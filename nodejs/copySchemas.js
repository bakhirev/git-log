const fs = require('node:fs');
const path = require('node:path');

const SCHEMA_FILES = ['shema.md', 'shema-commits.md', 'shema-files.md'];
const SOURCE_DIR = path.join(__dirname, 'debug');

function rewriteSchemaText(text) {
  return String(text).replace(/nodejs\/debug\/json\//g, 'json/');
}

function copySchemas(outputDir) {
  fs.mkdirSync(outputDir, { recursive: true });

  SCHEMA_FILES.forEach((fileName) => {
    const source = path.join(SOURCE_DIR, fileName);
    const text = fs.readFileSync(source, 'utf8');
    fs.writeFileSync(path.join(outputDir, fileName), rewriteSchemaText(text));
  });
}

module.exports = {
  SCHEMA_FILES,
  copySchemas,
};
