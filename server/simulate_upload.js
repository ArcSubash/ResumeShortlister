import fs from 'fs';
import path from 'path';

const testUpload = async () => {
  try {
    const filename = '1783524960713-792579034-Resume_1_Aarav_Sharma.pdf';
    const filePath = path.join('uploads', filename);

    if (!fs.existsSync(filePath)) {
      console.error(`File not found: ${filePath}`);
      return;
    }

    console.log('Sending upload request to http://localhost:5000/api/resumes/upload...');
    
    // Create boundary
    const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
    const fileBuffer = fs.readFileSync(filePath);
    
    // Build multipart/form-data payload manually for simplicity
    const header = `--${boundary}\r\nContent-Disposition: form-data; name="resumes"; filename="${filename}"\r\nContent-Type: application/pdf\r\n\r\n`;
    const footer = `\r\n--${boundary}--\r\n`;
    
    const body = Buffer.concat([
      Buffer.from(header, 'utf-8'),
      fileBuffer,
      Buffer.from(footer, 'utf-8')
    ]);

    const res = await fetch('http://localhost:5000/api/resumes/upload', {
      method: 'POST',
      headers: {
        'Content-Type': `multipart/form-data; boundary=${boundary}`
      },
      body: body
    });

    console.log(`Response Status: ${res.status}`);
    const data = await res.json();
    console.log('Response JSON:', JSON.stringify(data, null, 2));

  } catch (error) {
    console.error('Upload simulation failed:');
    console.error(error);
  }
};

testUpload();
