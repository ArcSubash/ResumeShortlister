# 🧠 AI Resume Shortlister

A production-ready **Full Stack MERN Application** that uses **Google Gemini AI** to analyze resumes, match candidates against job descriptions, and automatically rank and shortlist the best candidates.

> Built with React 19, Vite, Tailwind CSS, Express.js, MongoDB, and Google Gemini AI.

---

## ✨ Features

### Core
- **Multi-Resume Upload** — Drag & drop PDF/DOCX files (up to 10 at once, 10MB each)
- **AI Resume Analysis** — Extracts name, email, skills, education, projects, experience, certifications
- **AI Scoring** — Overall Score, ATS Score, Grammar, Formatting, Readability (0-100 each)
- **Job Description Matching** — Compare all resumes against a JD with overall/skill/experience/education/keyword match %
- **Auto Shortlisting** — Candidates ranked by AI scores with Excellent/Strong/Average/Weak recommendations

### AI Features
- 📝 **Interview Question Generator** — Role-specific technical, behavioral, and situational questions
- 💌 **Cover Letter Generator** — Personalized cover letters for candidates
- 🎯 **Best Job Role Suggestion** — AI recommends the ideal role for each candidate
- 🔑 **Keyword Density Analysis** — ATS optimization insights
- 📊 **Skill Gap Analysis** — Identify missing skills between resume and job
- 🚀 **Career Growth Suggestions** — Development roadmap and learning path
- 💡 **Resume Improvement Tips** — Actionable suggestions with grades
- 📡 **Strength Radar Chart** — Visualize candidate strengths across 8 dimensions

### Dashboard & Analytics
- Stats cards with totals, averages, and best candidate
- Top skills bar chart, score distribution, candidate distribution
- Upload trend line chart, technology frequency, education distribution
- Top candidates leaderboard

### Export
- **PDF Report** — Professional AI analysis report per candidate
- **CSV Export** — All candidates data
- **Excel Export** — Formatted spreadsheet with color-coded headers

### UI/UX
- 🌙 Dark/Light mode toggle
- 🪟 Glassmorphism design
- ✨ Smooth Framer Motion animations
- 📱 Fully responsive
- 💀 Skeleton loading states
- 🎨 Beautiful empty states

---

## 📁 Folder Structure

```
Resume Shortlister/
├── client/                          # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.jsx      # Collapsible glass sidebar
│   │   │   │   ├── Navbar.jsx       # Top navbar with theme toggle
│   │   │   │   └── DashboardLayout.jsx
│   │   │   └── ui/
│   │   │       ├── StatsCard.jsx    # Animated stat card
│   │   │       ├── SkeletonLoader.jsx
│   │   │       ├── EmptyState.jsx
│   │   │       ├── Modal.jsx        # Animated modal
│   │   │       ├── Badge.jsx        # Color-coded badges
│   │   │       ├── ScoreRing.jsx    # SVG circular score
│   │   │       └── ProgressBar.jsx  # Animated progress bar
│   │   ├── pages/
│   │   │   ├── Home.jsx             # Landing page
│   │   │   ├── Dashboard.jsx        # Stats & charts
│   │   │   ├── Upload.jsx           # Drag & drop upload
│   │   │   ├── Jobs.jsx             # Create JD & match
│   │   │   ├── Shortlist.jsx        # Ranked candidates table
│   │   │   ├── CandidateDetail.jsx  # Full profile
│   │   │   ├── Analytics.jsx        # Charts & leaderboard
│   │   │   ├── AITools.jsx          # All AI features
│   │   │   └── Search.jsx           # Universal search
│   │   ├── services/
│   │   │   └── api.js               # Axios API service
│   │   ├── context/
│   │   │   └── ThemeContext.jsx      # Dark/Light mode
│   │   ├── hooks/
│   │   │   └── useCustomHooks.js    # useDebounce, useFetch, etc.
│   │   ├── utils/
│   │   │   └── helpers.js           # Color, format utilities
│   │   ├── App.jsx                  # Router setup
│   │   ├── main.jsx                 # Entry point
│   │   └── index.css                # Tailwind + glassmorphism
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                          # Express Backend
│   ├── controllers/
│   │   ├── resumeController.js      # Upload, CRUD, download
│   │   ├── jobController.js         # JD CRUD, AI matching
│   │   ├── analyticsController.js   # Dashboard stats, charts
│   │   ├── aiController.js          # All AI feature endpoints
│   │   └── exportController.js      # PDF, CSV, Excel exports
│   ├── models/
│   │   ├── Resume.js                # Resume schema
│   │   └── Job.js                   # Job schema
│   ├── routes/
│   │   ├── resumeRoutes.js
│   │   ├── jobRoutes.js
│   │   ├── analyticsRoutes.js
│   │   ├── aiRoutes.js
│   │   └── exportRoutes.js
│   ├── services/
│   │   ├── geminiService.js         # All Gemini AI prompts
│   │   └── fileParser.js            # PDF/DOCX text extraction
│   ├── middleware/
│   │   ├── upload.js                # Multer config
│   │   └── errorHandler.js          # Global error handler
│   ├── utils/
│   │   └── helpers.js               # Response formatters
│   ├── uploads/                     # Uploaded files (auto-created)
│   ├── server.js                    # Entry point
│   ├── .env                         # Environment variables
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 🚀 Installation

### Prerequisites
- **Node.js** v18+
- **MongoDB** running locally or a MongoDB Atlas URI
- **Google Gemini API Key** — [Get one here](https://aistudio.google.com/apikey)

### 1. Clone the repository
```bash
git clone https://github.com/your-repo/ai-resume-shortlister.git
cd ai-resume-shortlister
```

### 2. Setup Backend
```bash
cd server
npm install
```

Edit the `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-resume-shortlister
GEMINI_API_KEY=your_actual_gemini_api_key_here
```

### 3. Setup Frontend
```bash
cd ../client
npm install
```

### 4. Run the Application
```bash
# Terminal 1: Start backend
cd server
npm run dev

# Terminal 2: Start frontend
cd client
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 🔑 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Backend server port | Yes (default: 5000) |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `GEMINI_API_KEY` | Google Gemini API key | Yes |
| `SMTP_HOST` | Email SMTP host | No |
| `SMTP_PORT` | Email SMTP port | No |
| `SMTP_USER` | Email username | No |
| `SMTP_PASS` | Email password | No |

---

## 📡 API Endpoints

### Resumes
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/resumes/upload` | Upload & analyze resumes |
| `GET` | `/api/resumes` | List all resumes (search/filter/sort) |
| `GET` | `/api/resumes/:id` | Get single resume |
| `DELETE` | `/api/resumes/:id` | Delete resume |
| `GET` | `/api/resumes/:id/download` | Download original file |

### Jobs
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/jobs` | Create job from text |
| `POST` | `/api/jobs/upload-jd` | Upload JD as PDF/DOCX |
| `GET` | `/api/jobs` | List all jobs |
| `GET` | `/api/jobs/:id` | Get single job |
| `DELETE` | `/api/jobs/:id` | Delete job |
| `POST` | `/api/jobs/:id/match` | Match all resumes against job |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/analytics/dashboard` | Dashboard stats |
| `GET` | `/api/analytics/charts` | Chart data |

### AI Features
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/ai/interview-questions` | Generate interview questions |
| `POST` | `/api/ai/cover-letter` | Generate cover letter |
| `POST` | `/api/ai/best-job-role` | Suggest best job role |
| `POST` | `/api/ai/keyword-density` | Analyze keyword density |
| `POST` | `/api/ai/skill-gaps` | Skill gap analysis |
| `POST` | `/api/ai/career-suggestions` | Career growth suggestions |
| `POST` | `/api/ai/resume-tips` | Resume improvement tips |
| `POST` | `/api/ai/strength-radar` | Strength radar data |

### Export
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/export/pdf/:id` | PDF report for a resume |
| `GET` | `/api/export/csv` | CSV export of all resumes |
| `GET` | `/api/export/excel` | Excel export of all resumes |

---

## 🚢 Deployment

### Backend (e.g., Railway, Render)
```bash
cd server
npm start
```

### Frontend (e.g., Vercel, Netlify)
```bash
cd client
npm run build
```

Set the `VITE_API_URL` environment variable to point to your deployed backend.

---

## 🔮 Future Scope

- [ ] Email notifications to shortlisted candidates (Nodemailer)
- [ ] Bulk resume download as ZIP
- [ ] Resume comparison side-by-side
- [ ] Custom scoring weights
- [ ] Multiple job matching simultaneously
- [ ] Resume template suggestions
- [ ] Team collaboration features
- [ ] Integration with LinkedIn API
- [ ] Video interview scheduling
- [ ] Automated follow-up emails

---

## 🛠 Tech Stack

| Technology | Purpose |
|-----------|---------|
| React 19 | Frontend framework |
| Vite | Build tool |
| Tailwind CSS v4 | Styling |
| React Router | Client-side routing |
| Framer Motion | Animations |
| Chart.js | Data visualization |
| Axios | HTTP client |
| React Hook Form | Form handling |
| React Hot Toast | Notifications |
| Lucide React | Icons |
| Express.js | Backend framework |
| MongoDB / Mongoose | Database |
| Multer | File uploads |
| pdf-parse | PDF text extraction |
| mammoth | DOCX text extraction |
| Google Gemini AI | AI analysis |
| PDFKit | PDF report generation |
| ExcelJS | Excel export |
| json2csv | CSV export |

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
