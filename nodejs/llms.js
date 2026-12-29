const fs = require('node:fs');
const path = require('node:path');

const LLMS_TEXT = `# Assayo

Git log statistics for scripts and LLMs. Files below are listed from typically smaller to typically larger.

Cost, vacations, and country are heuristics estimated from git history. They are not facts from HR, payroll, or travel records.

## Files

- toon/timestamp.toon
- json/server.json
- json/timestamp.json
- toon/server.toon
- yaml/server.yaml
- yaml/timestamp.yaml
- xml/server.xml
- xml/timestamp.xml
- toon/service.toon
- yaml/service.yaml
- json/service.json
- xml/service.xml
- toon/country.toon
- yaml/country.yaml
- json/country.json
- toon/team.toon
- xml/country.xml
- yaml/files-type.yaml
- toon/files-type.toon
- toon/email.toon
- json/files-type.json
- yaml/team.yaml
- toon/absence.toon
- xml/files-type.xml
- json/team.json
- yaml/email.yaml
- toon/firstLastCommit.toon
- json/email.json
- toon/taskCodes.toon
- yaml/files-extension.yaml
- xml/email.xml
- toon/files-extension.toon
- yaml/firstLastCommit.yaml
- xml/team.xml
- yaml/company.yaml
- toon/company.toon
- yaml/absence.yaml
- json/files-extension.json
- md/departments.md
- json/firstLastCommit.json
- json/company.json
- xml/files-extension.xml
- json/absence.json
- xml/firstLastCommit.xml
- xml/company.xml
- xml/absence.xml
- md/index.md
- yaml/taskCodes.yaml
- json/taskCodes.json
- toon/author.toon
- xml/taskCodes.xml
- toon/scope.toon
- yaml/author.yaml
- yaml/scope.yaml
- json/author.json
- md/month.md
- yaml/type.yaml
- json/scope.json
- toon/type.toon
- json/type.json
- toon/release.toon
- yaml/release.yaml
- xml/author.xml
- xml/scope.xml
- json/release.json
- toon/files-refactor.toon
- xml/type.xml
- xml/release.xml
- yaml/files-refactor.yaml
- json/files-refactor.json
- yaml/week.yaml
- toon/month.toon
- yaml/month.yaml
- toon/week.toon
- xml/files-refactor.xml
- json/week.json
- json/month.json
- xml/week.xml
- xml/month.xml
- md/tasks.md
- yaml/pr.yaml
- toon/pr.toon
- json/pr.json
- toon/tasks.toon
- yaml/tasks.yaml
- xml/pr.xml
- json/tasks.json
- xml/tasks.xml
- toon/files-tree.toon
- toon/files-files.toon
- yaml/files-tree.yaml
- yaml/files-files.yaml
- json/files-tree.json
- json/files-files.json
- toon/files-removedTree.toon
- xml/files-tree.xml
- md/files.md
- commits.toon
- yaml/files-removedTree.yaml
- xml/files-files.xml
- commits.yaml
- json/files-removedTree.json
- commits.json
- xml/files-removedTree.xml
- commits.xml
`;

function getLlmsText() {
  return LLMS_TEXT;
}

function writeLlmsFile(outputDir) {
  fs.writeFileSync(path.join(outputDir, 'llms.txt'), getLlmsText());
}

module.exports = {
  LLMS_TEXT,
  getLlmsText,
  writeLlmsFile,
};
