// Empty string skips the module. The same file name concatenates content from several modules.
const OUTPUT_FILES = {
  statisticsByCommits: {
    quality: 'index.md',
    service: 'index.md',
    team: 'index.md',
    author: 'index.md',
    company: 'index.md',
    scope: 'index.md',
    type: 'tasks.md',
    timestamp: '',
    month: 'month.md',
    week: '',
    pr: 'pull_requests.md',
    tasks: 'tasks.md',
    release: 'CHANGELOG.md',
    scoring: '',
    taskCodes: 'departments.md',
    taskNumbersDate: '',
    server: '',
    absence: 'absence.md',
    email: 'email.md',
  },
  statisticsByFiles: {
    files: 'files.md',
    extension: 'files.md',
    type: 'files.md',
    tree: 'files.md',
    removedTree: 'files.md',
    refactor: 'files.md',
  },
};

module.exports = {
  OUTPUT_FILES,
};
