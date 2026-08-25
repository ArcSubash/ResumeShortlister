import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', 'data');

// Ensure database directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to generate MongoDB-like ObjectId
function generateObjectId() {
  return crypto.randomBytes(12).toString('hex');
}

// Database helper functions to read/write JSON files
function readData(collectionName) {
  const filePath = path.join(DATA_DIR, `${collectionName.toLowerCase()}s.json`);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([], null, 2));
    return [];
  }
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error(`Error reading database file ${filePath}:`, err);
    return [];
  }
}

function writeData(collectionName, data) {
  const filePath = path.join(DATA_DIR, `${collectionName.toLowerCase()}s.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// In-memory model registry
const registeredModels = {};

// Mongoose interface mock
const mongoose = {
  connect: async (uri) => {
    console.log(`🔌 Mock Mongoose: Initializing file database at ${DATA_DIR}`);
    return {
      connection: {
        host: 'local-file-system'
      }
    };
  },

  Schema: class Schema {
    constructor(definition, options) {
      this.definition = definition;
      this.options = options;
    }
    index() {} // No-op
  },

  model: (name, schema) => {
    if (registeredModels[name]) {
      return registeredModels[name];
    }

    class Model {
      constructor(data = {}) {
        Object.assign(this, data);
        if (!this._id) {
          this._id = generateObjectId();
        }
        if (!this.createdAt) {
          this.createdAt = new Date().toISOString();
        }
        this.updatedAt = new Date().toISOString();
      }

      toObject() {
        return JSON.parse(JSON.stringify(this));
      }

      async save() {
        const records = readData(name);
        const index = records.findIndex(r => r._id === this._id);
        
        const doc = this.toObject();
        doc.updatedAt = new Date().toISOString();

        if (index >= 0) {
          records[index] = doc;
        } else {
          records.push(doc);
        }

        writeData(name, records);
        Object.assign(this, doc);
        return this;
      }
    }

    // Static Query Methods on Model
    Model.find = (filter) => {
      const records = readData(name);
      return new Query(records, filter, name);
    };

    Model.findOne = (filter) => {
      const records = readData(name);
      return new Query(records, filter, name, true);
    };

    Model.findById = (id) => {
      const records = readData(name);
      const stringId = id ? id.toString() : '';
      return new Query(records, { _id: stringId }, name, true);
    };

    Model.findByIdAndDelete = async (id) => {
      const records = readData(name);
      const stringId = id ? id.toString() : '';
      const index = records.findIndex(r => r._id === stringId);
      if (index >= 0) {
        const deleted = records.splice(index, 1)[0];
        writeData(name, records);
        return deleted;
      }
      return null;
    };

    Model.countDocuments = async (filter = {}) => {
      const records = readData(name);
      const query = new Query(records, filter, name);
      const matched = query._executeFilter();
      return matched.length;
    };

    Model.updateMany = async (filter, update) => {
      const records = readData(name);
      let count = 0;
      
      const query = new Query(records, filter, name);
      const matched = query._executeFilter();
      const matchedIds = matched.map(m => m._id);

      const updatedRecords = records.map(record => {
        if (matchedIds.includes(record._id)) {
          count++;
          const updated = { ...record };
          if (update.$set) {
            // Merge update properties
            for (const [key, value] of Object.entries(update.$set)) {
              if (key.includes('.')) {
                // handle nested path like matchScores.overall
                const parts = key.split('.');
                let current = updated;
                for (let i = 0; i < parts.length - 1; i++) {
                  if (!current[parts[i]]) current[parts[i]] = {};
                  current = current[parts[i]];
                }
                current[parts[parts.length - 1]] = value;
              } else {
                updated[key] = value;
              }
            }
          }
          updated.updatedAt = new Date().toISOString();
          return updated;
        }
        return record;
      });

      writeData(name, updatedRecords);
      return { modifiedCount: count };
    };

    Model.aggregate = async (pipeline) => {
      let records = readData(name);

      for (const stage of pipeline) {
        if (stage.$match) {
          const filter = stage.$match;
          records = new Query(records, filter, name)._executeFilter();
        } else if (stage.$group) {
          const { _id, ...fields } = stage.$group;
          
          if (_id === null) {
            // Group all
            const groupResult = { _id: null };
            for (const [key, op] of Object.entries(fields)) {
              if (op.$avg) {
                const fieldName = op.$avg.replace('$', '');
                const vals = records.map(r => r[fieldName]).filter(v => typeof v === 'number');
                const avg = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0;
                groupResult[key] = avg;
              }
            }
            records = [groupResult];
          } else if (typeof _id === 'string' && _id.startsWith('$')) {
            const groupField = _id.replace('$', '');
            const groups = {};
            for (const rec of records) {
              const val = rec[groupField] || '';
              if (!groups[val]) {
                groups[val] = [];
              }
              groups[val].push(rec);
            }
            records = Object.entries(groups).map(([key, groupRecs]) => {
              const res = { _id: key };
              for (const [fieldKey, op] of Object.entries(fields)) {
                if (op.$sum) {
                  res[fieldKey] = groupRecs.length;
                }
              }
              return res;
            });
          }
        } else if (stage.$project) {
          const projectConfig = stage.$project;
          records = records.map(rec => {
            const projected = {};
            for (const [key, config] of Object.entries(projectConfig)) {
              if (config && typeof config === 'object') {
                if (config.$concatArrays) {
                  // Concat arrays with $ifNull checks
                  let combined = [];
                  for (const arrayConfig of config.$concatArrays) {
                    if (arrayConfig.$ifNull) {
                      const fieldPath = arrayConfig.$ifNull[0].replace('$', '');
                      const fallback = arrayConfig.$ifNull[1];
                      
                      // Resolve nested path
                      const val = fieldPath.split('.').reduce((o, i) => (o ? o[i] : null), rec);
                      combined = combined.concat(val || fallback);
                    }
                  }
                  projected[key] = combined;
                } else if (config.$size) {
                  if (config.$size.$ifNull) {
                    const fieldPath = config.$size.$ifNull[0].replace('$', '');
                    const fallback = config.$size.$ifNull[1];
                    const val = fieldPath.split('.').reduce((o, i) => (o ? o[i] : null), rec);
                    projected[key] = (val || fallback).length;
                  }
                }
              } else {
                projected[key] = rec[key];
              }
            }
            if (rec._id) projected._id = rec._id;
            return projected;
          });
        } else if (stage.$unwind) {
          let fieldName = '';
          let preserveNullAndEmptyArrays = false;
          if (typeof stage.$unwind === 'string') {
            fieldName = stage.$unwind.replace('$', '');
          } else {
            fieldName = stage.$unwind.path.replace('$', '');
            preserveNullAndEmptyArrays = stage.$unwind.preserveNullAndEmptyArrays;
          }

          const unwound = [];
          for (const rec of records) {
            // Resolve nested path
            const val = fieldName.split('.').reduce((o, i) => (o ? o[i] : null), rec);
            if (Array.isArray(val) && val.length > 0) {
              for (const item of val) {
                const copy = JSON.parse(JSON.stringify(rec));
                
                // Set nested field
                const parts = fieldName.split('.');
                let current = copy;
                for (let i = 0; i < parts.length - 1; i++) {
                  current = current[parts[i]];
                }
                current[parts[parts.length - 1]] = item;
                unwound.push(copy);
              }
            } else if (preserveNullAndEmptyArrays) {
              unwound.push(rec);
            }
          }
          records = unwound;
        } else if (stage.$bucket) {
          const { groupBy, boundaries, default: defaultVal, output } = stage.$bucket;
          const groupField = groupBy.replace('$', '');
          const buckets = {};
          
          // Initialize buckets
          for (let i = 0; i < boundaries.length - 1; i++) {
            const key = `${boundaries[i]}-${boundaries[i+1]}`;
            buckets[key] = [];
          }
          buckets[defaultVal] = [];

          for (const rec of records) {
            const val = rec[groupField];
            let placed = false;
            for (let i = 0; i < boundaries.length - 1; i++) {
              if (val >= boundaries[i] && val < boundaries[i+1]) {
                const key = `${boundaries[i]}-${boundaries[i+1]}`;
                buckets[key].push(rec);
                placed = true;
                break;
              }
            }
            if (!placed) {
              buckets[defaultVal].push(rec);
            }
          }

          records = Object.entries(buckets).map(([key, bucketRecs]) => {
            let label = key;
            // Map boundaries to standard outputs
            if (key.includes('-')) {
              const [start] = key.split('-');
              label = parseInt(start);
            }
            return {
              _id: label,
              count: bucketRecs.length
            };
          });
        } else if (stage.$sort) {
          const sortField = Object.keys(stage.$sort)[0];
          const direction = stage.$sort[sortField];
          records.sort((a, b) => {
            const valA = a[sortField] !== undefined ? a[sortField] : '';
            const valB = b[sortField] !== undefined ? b[sortField] : '';
            if (valA < valB) return -1 * direction;
            if (valA > valB) return 1 * direction;
            return 0;
          });
        } else if (stage.$limit) {
          records = records.slice(0, stage.$limit);
        }
      }

      return records;
    };

    registeredModels[name] = Model;
    return Model;
  }
};

// Mongoose Types and Schemas properties
mongoose.Schema.Types = {
  ObjectId: 'ObjectId'
};

// Query Builder Class
class Query {
  constructor(records, filter = {}, modelName, single = false) {
    this.records = records;
    this.filter = filter;
    this.modelName = modelName;
    this.single = single;
    this._selectFields = null;
    this._sortOption = null;
    this._skipOption = 0;
    this._limitOption = null;
    this._populateField = null;
  }

  select(fields) {
    this._selectFields = fields;
    return this;
  }

  sort(option) {
    this._sortOption = option;
    return this;
  }

  skip(num) {
    this._skipOption = num;
    return this;
  }

  limit(num) {
    this._limitOption = num;
    return this;
  }

  populate(field) {
    this._populateField = field;
    return this;
  }

  lean() {
    return this; // JSON records are already lean
  }

  // Promise resolution support
  then(onfulfilled, onrejected) {
    return this.exec().then(onfulfilled, onrejected);
  }

  async exec() {
    let results = this._executeFilter();

    // Sorting
    if (this._sortOption) {
      const sortField = Object.keys(this._sortOption)[0];
      const direction = this._sortOption[sortField];
      results.sort((a, b) => {
        // Handle nested fields like matchScores.overall
        const getVal = (obj, path) => path.split('.').reduce((o, i) => (o ? o[i] : null), obj);
        const valA = getVal(a, sortField) !== undefined ? getVal(a, sortField) : '';
        const valB = getVal(b, sortField) !== undefined ? getVal(b, sortField) : '';
        if (valA < valB) return -1 * direction;
        if (valA > valB) return 1 * direction;
        return 0;
      });
    }

    // Skip & Limit
    if (this._skipOption) {
      results = results.slice(this._skipOption);
    }
    if (this._limitOption !== null) {
      results = results.slice(0, this._limitOption);
    }

    // Populate (e.g. populating jobMatch in resume)
    if (this._populateField && this.modelName === 'Resume') {
      const jobs = readData('Job');
      results = results.map(res => {
        if (res.jobMatch) {
          const matchedJob = jobs.find(j => j._id === res.jobMatch.toString());
          if (matchedJob) {
            return { ...res, jobMatch: matchedJob };
          }
        }
        return res;
      });
    }

    // Select fields
    if (this._selectFields) {
      const isExclude = this._selectFields.startsWith('-');
      const selectFieldsArray = this._selectFields.replace('-', '').split(' ').filter(Boolean);

      results = results.map(res => {
        const selected = {};
        if (isExclude) {
          for (const [k, v] of Object.entries(res)) {
            if (!selectFieldsArray.includes(k)) {
              selected[k] = v;
            }
          }
        } else {
          for (const k of selectFieldsArray) {
            if (res[k] !== undefined) {
              selected[k] = res[k];
            }
          }
          if (res._id) selected._id = res._id; // standard mongoose behavior
        }
        return selected;
      });
    }

    // Return single or array
    if (this.single) {
      // Re-hydrate with save method
      const Model = registeredModels[this.modelName];
      return results[0] ? new Model(results[0]) : null;
    }

    const Model = registeredModels[this.modelName];
    return results.map(r => new Model(r));
  }

  _executeFilter() {
    return this.records.filter(record => {
      for (const [key, filterVal] of Object.entries(this.filter)) {
        if (key === '$text') {
          // Simple search text implementation
          const searchStr = (filterVal.$search || '').toLowerCase();
          const candidateName = (record.candidateName || '').toLowerCase();
          const email = (record.email || '').toLowerCase();
          const extractedText = (record.extractedText || '').toLowerCase();
          const programming = (record.skills?.programming || []).join(' ').toLowerCase();
          const frameworks = (record.skills?.frameworks || []).join(' ').toLowerCase();

          const match = candidateName.includes(searchStr) || 
                        email.includes(searchStr) || 
                        extractedText.includes(searchStr) ||
                        programming.includes(searchStr) ||
                        frameworks.includes(searchStr);
          if (!match) return false;
          continue;
        }

        if (key === '$or') {
          // [{ 'skills.programming': regex }, ...]
          const matchOr = filterVal.some(orClause => {
            const orKey = Object.keys(orClause)[0];
            const orRegex = orClause[orKey];
            if (orKey.startsWith('skills.')) {
              const skillCategory = orKey.replace('skills.', '');
              const arr = record.skills?.[skillCategory] || [];
              return arr.some(item => orRegex.test(item));
            }
            return false;
          });
          if (!matchOr) return false;
          continue;
        }

        // Handle nested fields in query like 'education.degree'
        if (key.includes('.')) {
          const parts = key.split('.');
          let val = record;
          for (const p of parts) {
            if (Array.isArray(val)) {
              // Education degree is an array, check if any matches
              val = val.map(item => item[p]);
              break;
            }
            val = val ? val[p] : null;
          }

          if (filterVal instanceof RegExp) {
            if (Array.isArray(val)) {
              if (!val.some(v => filterVal.test(v))) return false;
            } else {
              if (!filterVal.test(val)) return false;
            }
          } else {
            if (val !== filterVal) return false;
          }
          continue;
        }

        const recordVal = record[key];

        if (filterVal && typeof filterVal === 'object' && !(filterVal instanceof RegExp)) {
          // Range queries: $gte, $lte
          if (filterVal.$gte !== undefined && recordVal < filterVal.$gte) return false;
          if (filterVal.$lte !== undefined && recordVal > filterVal.$lte) return false;
        } else if (filterVal instanceof RegExp) {
          if (!filterVal.test(recordVal)) return false;
        } else {
          // Direct matching
          if (recordVal !== filterVal) return false;
        }
      }
      return true;
    });
  }
}

export default mongoose;
