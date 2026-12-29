/**
 * Demo 03: Node.js Streams (Readable, Transform, Writable & pipe to file)
 */
const fs = require('fs');
const path = require('path');
const { Readable, Writable, Transform } = require('stream');
const { pipeline } = require('stream/promises');

const outputDir = path.join(__dirname, 'temp-output');
const outputFile = path.join(outputDir, 'transformed-students.txt');

async function runStreamsDemo() {
  console.log('=== DEMO 03: NODE.JS STREAMS ===\n');

  fs.mkdirSync(outputDir, { recursive: true });

  const lines = [
    '101 | Aarav Sharma | aarav.sharma@college.edu | 92\n',
    '102 | Priya Reddy | priya.reddy@college.edu | 86\n',
    '103 | Rohan Nair | rohan.nair@college.edu | 78\n',
    '104 | Sneha Kulkarni | sneha.kulkarni@college.edu | 89\n',
  ];

  // 1. Readable stream emitting student records chunk by chunk
  const studentReadable = Readable.from(lines);

  // 2. Transform stream: mask email addresses for privacy
  const emailMaskTransform = new Transform({
    transform(chunk, encoding, callback) {
      const text = chunk.toString('utf8');
      const masked = text.replace(
        /([a-zA-Z0-9._%+-])([a-zA-Z0-9._%+-]*)(@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g,
        (_, first, middle, domain) => `${first}${'*'.repeat(Math.min(middle.length, 5))}${domain}`
      );
      callback(null, masked);
    },
  });

  // 3. Transform stream: convert record text to UPPERCASE
  const upperCaseTransform = new Transform({
    transform(chunk, encoding, callback) {
      callback(null, chunk.toString('utf8').toUpperCase());
    },
  });

  // 4. Writable stream to file
  const fileWritable = fs.createWriteStream(outputFile, 'utf8');

  // Pipe: Readable -> Mask Emails -> Uppercase -> File
  await pipeline(studentReadable, emailMaskTransform, upperCaseTransform, fileWritable);
  console.log(`[1] Pipeline completed! Output written to:\n    ${outputFile}\n`);

  // 5. Read back with a custom Writable stream collecting chunks
  const readBackStream = fs.createReadStream(outputFile, { encoding: 'utf8', highWaterMark: 64 });
  let chunkCount = 0;

  const consoleWritable = new Writable({
    write(chunk, encoding, callback) {
      chunkCount += 1;
      process.stdout.write(chunk.toString('utf8'));
      callback();
    },
  });

  console.log('[2] Streaming file contents back (highWaterMark = 64 bytes):');
  await pipeline(readBackStream, consoleWritable);
  console.log(`\n[3] Total chunks streamed from file: ${chunkCount}`);

  // Clean up temporary directory
  fs.rmSync(outputDir, { recursive: true, force: true });
  console.log('[4] Temporary stream output directory cleaned up successfully.');
}

runStreamsDemo().catch((error) => {
  console.error('Stream demo failed:', error);
  process.exitCode = 1;
});
