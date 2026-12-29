const fs = require('node:fs');
const path = require('node:path');

const LLMS_HEADER = `# Assayo

Git log statistics for scripts and LLMs. Files below are listed from smaller to larger.

Cost, vacations, and country are heuristics estimated from git history. They are not facts from HR, payroll, or travel records.

## Files
`;

const FORMAT_SPECS = {
  json: { dir: 'json', ext: '.json', root: 'commits.json' },
  xml: { dir: 'xml', ext: '.xml', root: 'commits.xml' },
  yaml: { dir: 'yaml', ext: '.yaml', root: 'commits.yaml' },
  toon: { dir: 'toon', ext: '.toon', root: 'commits.toon' },
  markdown: { dir: 'md', ext: '.md', root: null },
};

const SCHEMA_FILES = ['shema.md', 'shema-commits.md', 'shema-files.md'];

function toPosixPath(relativePath) {
  return String(relativePath).split(path.sep).join('/');
}

function collectFile(outputDir, relativePath, files) {
  const filePath = path.join(outputDir, relativePath);
  if (!fs.existsSync(filePath)) return;

  const stat = fs.statSync(filePath);
  if (!stat.isFile()) return;

  files.push({
    relativePath: toPosixPath(relativePath),
    size: stat.size,
  });
}

function collectFormatFiles(outputDir, spec, files) {
  if (spec.root) {
    collectFile(outputDir, spec.root, files);
  }

  const dirPath = path.join(outputDir, spec.dir);
  if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
    return;
  }

  fs.readdirSync(dirPath).forEach((name) => {
    if (!name.endsWith(spec.ext)) return;
    collectFile(outputDir, path.join(spec.dir, name), files);
  });
}

function selectedFormats(formats) {
  if (!formats || typeof formats !== 'object') {
    return Object.keys(FORMAT_SPECS);
  }

  return Object.keys(FORMAT_SPECS).filter((name) => formats[name]);
}

function collectExistingFiles(outputDir, formats) {
  const files = [];

  selectedFormats(formats).forEach((name) => {
    collectFormatFiles(outputDir, FORMAT_SPECS[name], files);
  });

  SCHEMA_FILES.forEach((fileName) => {
    collectFile(outputDir, fileName, files);
  });

  files.sort((a, b) => {
    if (a.size !== b.size) return a.size - b.size;
    return a.relativePath.localeCompare(b.relativePath);
  });

  return files;
}

function getLlmsText(outputDir, formats) {
  const files = collectExistingFiles(outputDir, formats);
  const lines = files.map((file) => `- ${file.relativePath}`);
  return `${LLMS_HEADER}\n${lines.join('\n')}${lines.length ? '\n' : ''}`;
}

function writeLlmsFile(outputDir, formats) {
  fs.writeFileSync(path.join(outputDir, 'llms.txt'), getLlmsText(outputDir, formats));
}

module.exports = {
  LLMS_HEADER,
  getLlmsText,
  writeLlmsFile,
};
