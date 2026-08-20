const http = require('http');

const sessionId = '10626411-e776-46d3-b95f-ef68f445eb65';

const data = JSON.stringify({
  studentId: 'test-student-final',
  sessionId: sessionId,
  transcript: 'What is the name of Dell founder'
});

const options = {
  hostname: 'localhost',
  port: 3001,
  path: `/api/voice-tutor/session/${sessionId}/turn`,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  console.log(`HEADERS: ${JSON.stringify(res.headers)}`);
  
  let body = '';
  res.on('data', (chunk) => {
    body += chunk;
  });
  
  res.on('end', () => {
    console.log('BODY:', body);
  });
});

req.on('error', (e) => {
  console.error(`ERROR: ${e.message}`);
});

req.write(data);
req.end();
