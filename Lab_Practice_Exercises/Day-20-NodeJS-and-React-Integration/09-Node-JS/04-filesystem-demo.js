/**
 * Demo 04: Node.js File System (Synchronous & Asynchronous fs / fs.promises)
 */
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');

const sandboxDir = path.join(__dirname, 'temp-fs-demo');
const syncFile = path.join(sandboxDir, 'sync-notes.txt');
const asyncFile = path.join(sandboxDir, 'async-students.log');

async function runFileSystemDemo() {
  console.log('=== DEMO 04: NODE.JS FILE SYSTEM ===\n');

  // --- PART A: Synchronous API ---
  console.log('[1] Synchronous Operations:');
  fs.mkdirSync(sandboxDir, { recursive: true });
  fs.writeFileSync(syncFile, 'Line 1: Written synchronously via fs.writeFileSync\n', 'utf8');
  fs.appendFileSync(syncFile, 'Line 2: Appended via fs.appendFileSync\n', 'utf8');

  const syncContent = fs.readFileSync(syncFile, 'utf8');
  console.log(`    Created dir : ${path.basename(sandboxDir)}`);
  console.log(`    Read content:\n      ${syncContent.trim().replace(/\n/g, '\n      ')}\n`);

  // --- PART B: Asynchronous Promise API ---
  console.log('[2] Asynchronous Operations (fs.promises):');
  await fsp.writeFile(asyncFile, 'Student Log Initialized\n', 'utf8');
  await fsp.appendFile(asyncFile, 'Aarav Sharma - CSE - 92\nPriya Reddy - ECE - 86\n', 'utf8');

  const asyncContent = await fsp.readFile(asyncFile, 'utf8');
  console.log(`    Async file content:\n      ${asyncContent.trim().replace(/\n/g, '\n      ')}\n`);

  // --- PART C: Directory listing & file stats ---
  console.log('[3] readdir() & stat():');
  const entries = await fsp.readdir(sandboxDir);
  for (const entry of entries) {
    const fullPath = path.join(sandboxDir, entry);
    const stats = await fsp.stat(fullPath);
    console.log(`    - ${entry} | size: ${stats.size} bytes | isFile: ${stats.isFile()}`);
  }

  // --- PART D: Cleanup (delete files & directory) ---
  console.log('\n[4] Deleting temporary files & directory:');
  await fsp.unlink(syncFile);
  await fsp.unlink(asyncFile);
  await fsp.rmdir(sandboxDir);
  console.log(`    Exists after cleanup? ${fs.existsSync(sandboxDir)}`);
}

runFileSystemDemo().catch((error) => {
  console.error('File system demo failed:', error);
  process.exitCode = 1;
});
