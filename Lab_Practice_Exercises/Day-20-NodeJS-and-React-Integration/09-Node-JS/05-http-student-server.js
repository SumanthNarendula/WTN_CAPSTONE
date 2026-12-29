/**
 * Demo 05: Pure Node.js HTTP Student API Server (Zero External Dependencies)
 * Default Port: 3001 (override with PORT environment variable)
 *
 * Endpoints:
 *   GET    /                   - API overview & available routes
 *   GET    /api/health         - Server health check
 *   GET    /api/students       - List all students (optional ?department=CSE)
 *   GET    /api/students/:id   - Fetch single student by ID
 *   POST   /api/students       - Add a new student (in-memory for session)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3001;
const DATA_PATH = path.join(__dirname, 'sample-data', 'students.json');

let students = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload, null, 2));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk.toString('utf8');
      if (raw.length > 1e6) {
        reject(new Error('Request payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || `localhost:${PORT}`}`);
  const pathname = url.pathname;
  const method = req.method;

  // Handle CORS preflight requests
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  // GET /
  if (method === 'GET' && pathname === '/') {
    sendJson(res, 200, {
      service: 'Node.js Student HTTP Server',
      nodeVersion: process.version,
      endpoints: [
        'GET /api/health',
        'GET /api/students',
        'GET /api/students?department=CSE',
        'GET /api/students/:id',
        'POST /api/students',
      ],
    });
    return;
  }

  // GET /api/health
  if (method === 'GET' && pathname === '/api/health') {
    sendJson(res, 200, {
      status: 'UP',
      timestamp: new Date().toISOString(),
      studentCount: students.length,
    });
    return;
  }

  // GET /api/students
  if (method === 'GET' && pathname === '/api/students') {
    const deptFilter = url.searchParams.get('department');
    const result = deptFilter
      ? students.filter(
          (s) => s.department.toLowerCase() === deptFilter.trim().toLowerCase()
        )
      : students;
    sendJson(res, 200, result);
    return;
  }

  // GET /api/students/:id
  const idMatch = pathname.match(/^\/api\/students\/(\d+)$/);
  if (method === 'GET' && idMatch) {
    const id = Number(idMatch[1]);
    const student = students.find((s) => s.id === id);
    if (!student) {
      sendJson(res, 404, { error: `Student with id ${id} not found` });
      return;
    }
    sendJson(res, 200, student);
    return;
  }

  // POST /api/students
  if (method === 'POST' && pathname === '/api/students') {
    try {
      const body = await readJsonBody(req);
      const { studentName, department, email, marks } = body;

      if (!studentName || !department || !email || marks === undefined) {
        sendJson(res, 400, {
          error: 'Required fields: studentName, department, email, marks',
        });
        return;
      }

      const numericMarks = Number(marks);
      if (Number.isNaN(numericMarks) || numericMarks < 0 || numericMarks > 100) {
        sendJson(res, 400, { error: 'marks must be a number between 0 and 100' });
        return;
      }

      const nextId =
        students.length > 0 ? Math.max(...students.map((s) => s.id)) + 1 : 1;
      const newStudent = {
        id: nextId,
        studentName: String(studentName).trim(),
        department: String(department).trim().toUpperCase(),
        email: String(email).trim(),
        marks: numericMarks,
      };
      students = [...students, newStudent];
      sendJson(res, 201, newStudent);
    } catch (error) {
      sendJson(res, 400, { error: error.message });
    }
    return;
  }

  // 404 Not Found
  sendJson(res, 404, {
    error: 'Route not found',
    method,
    path: pathname,
  });
});

server.listen(PORT, () => {
  console.log(`Node.js Student HTTP Server running at http://localhost:${PORT}`);
  console.log(`Loaded ${students.length} students from sample-data/students.json`);
});
