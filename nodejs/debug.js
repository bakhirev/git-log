const fs = require('node:fs');
const path = require('node:path');

const { createJsonReport } = require('./createJsonReport');
// const { writeXmlReport } = require('./createXmlReport');
// const { writeYamlReport } = require('./createYamlReport');
// const { writeToonReport } = require('./createToonReport');
const { writeMarkdownReport } = require('./createMarkdownReport');

function unwrapLog(text) {
  let content = String(text || '');

  if (content.startsWith('R(f`')) {
    content = content.slice(4);
  }
  if (content.endsWith('`);')) {
    content = content.slice(0, -3);
  } else if (content.endsWith('`);\n')) {
    content = content.slice(0, -4);
  } else if (content.endsWith('`);\r\n')) {
    content = content.slice(0, -5);
  }

  return content
    .replace(/`/gim, '')
    .replace(/\$/gim, 'S');
}

function runDebug() {
  const rootDir = process.cwd();
  const inputPath = path.resolve(rootDir, '../test.txt');
  const outputDir = path.resolve(rootDir, 'debug');
  const raw = fs.readFileSync(inputPath, 'utf8');
  const content = unwrapLog(raw);

  fs.mkdirSync(outputDir, { recursive: true });
  const reportData = createJsonReport(content, outputDir);
  // writeXmlReport(reportData, outputDir);
  // writeYamlReport(reportData, outputDir);
  // writeToonReport(reportData, outputDir);
  writeMarkdownReport(reportData, outputDir);

  console.log(`Assayo: debug json, xml, yaml, toon and md folders were saved to ${outputDir}`);
}

if (require.main === module) {
  runDebug();
}

module.exports = runDebug;
