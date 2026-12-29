/**
 * Demo 02: Node.js Buffers & Character Encodings (UTF-8, Base64, Hex)
 */
const { Buffer } = require('buffer');

console.log('=== DEMO 02: NODE.JS BUFFERS ===\n');

// 1. Buffer.alloc() - zero-filled safe allocation
const allocatedBuf = Buffer.alloc(16);
const writtenBytes = allocatedBuf.write('WTN Node.js', 0, 'utf8');
console.log('[1] Buffer.alloc(16) + write():');
console.log(`    Bytes written : ${writtenBytes}`);
console.log(`    Raw hex       : ${allocatedBuf.toString('hex')}`);
console.log(`    UTF-8 trimmed : "${allocatedBuf.subarray(0, writtenBytes).toString('utf8')}"\n`);

// 2. Buffer.from() - creating from strings and encodings
const studentText = 'Student: Aarav Sharma | Dept: CSE | Marks: 92';
const textBuf = Buffer.from(studentText, 'utf8');
const base64Encoded = textBuf.toString('base64');
const hexEncoded = textBuf.toString('hex');

console.log('[2] Buffer.from() & Encodings:');
console.log(`    Original UTF-8 : ${studentText}`);
console.log(`    Byte Length    : ${textBuf.length} bytes`);
console.log(`    Base64 Encoded : ${base64Encoded}`);
console.log(`    Hex Preview    : ${hexEncoded.slice(0, 40)}...`);
console.log(`    Decoded Base64 : ${Buffer.from(base64Encoded, 'base64').toString('utf8')}\n`);

// 3. Buffer.concat() - combining multiple buffers
const partA = Buffer.from('Hello, ', 'utf8');
const partB = Buffer.from('Full-Stack ', 'utf8');
const partC = Buffer.from('Developer!', 'utf8');
const combined = Buffer.concat([partA, partB, partC]);
console.log('[3] Buffer.concat():');
console.log(`    Combined (${combined.length} bytes): "${combined.toString('utf8')}"\n`);

// 4. Buffer slicing (subarray shares underlying memory) & Buffer.compare()
const sliceView = combined.subarray(7, 17);
console.log('[4] Buffer.subarray() & Buffer.compare():');
console.log(`    Subarray [7..17] : "${sliceView.toString('utf8')}"`);
console.log(`    Compare(partA, partB) : ${Buffer.compare(partA, partB)} (negative means partA < partB)`);
console.log(`    Equals self           : ${textBuf.equals(Buffer.from(base64Encoded, 'base64'))}`);
