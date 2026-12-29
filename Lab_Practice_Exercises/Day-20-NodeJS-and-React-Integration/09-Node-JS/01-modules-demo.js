/**
 * Demo 01: CommonJS Custom Modules & Built-in Node.js Modules (path, os, events)
 */
const path = require('path');
const os = require('os');
const fs = require('fs');
const EventEmitter = require('events');
const {
  calculateAverage,
  findTopScorer,
  groupByDepartment,
  formatStudentSummary,
} = require('./studentHelper');

console.log('=== DEMO 01: NODE.JS MODULES & EVENTS ===\n');

// 1. Built-in path & os modules
const dataFilePath = path.join(__dirname, 'sample-data', 'students.json');
console.log('[1] Built-in Modules Info:');
console.log(`    Node Version : ${process.version}`);
console.log(`    Platform     : ${os.platform()} (${os.arch()})`);
console.log(`    Data File    : ${path.basename(dataFilePath)} in ${path.dirname(dataFilePath)}`);
console.log(`    Extension    : ${path.extname(dataFilePath)}\n`);

// 2. Load student JSON data
const students = JSON.parse(fs.readFileSync(dataFilePath, 'utf8'));

// 3. Use custom CommonJS module
console.log('[2] Custom Module (studentHelper.js) Output:');
students.forEach((student) => {
  console.log(`    ${formatStudentSummary(student)}`);
});

const avg = calculateAverage(students);
const topper = findTopScorer(students);
const grouped = groupByDepartment(students);

console.log(`\n    Average Marks : ${avg}`);
console.log(`    Top Scorer    : ${topper.studentName} (${topper.marks} marks)`);
console.log(`    By Department : ${JSON.stringify(grouped)}\n`);

// 4. Built-in EventEmitter module
const emitter = new EventEmitter();
emitter.on('reportGenerated', (payload) => {
  console.log('[3] EventEmitter "reportGenerated" triggered:');
  console.log(`    Processed ${payload.count} students | Avg = ${payload.average} | Status = ${payload.status}`);
});

emitter.emit('reportGenerated', {
  count: students.length,
  average: avg,
  status: 'SUCCESS',
});
