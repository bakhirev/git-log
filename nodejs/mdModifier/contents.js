const TABLE_OF_CONTENTS = {
  statisticsByCommits: {
    firstLastCommit: '',
    team: 'Common information about repository',
    author: 'Users who take commits',
    company: 'Companies where the users worked',
    country: '',
    scope: '',
    type: 'Type of tasks',
    timestamp: '',
    month: '',
    week: '',
    beautifulTaskNumbers: '',
    pr: '',
    tasks: 'List of tasks',
    release: 'Change log',
    scoring: '',
    taskCodes: 'Departments where the users worked',
    taskNumbersDate: '',
    absence: '',
    server: '',
    service: '',
    email: '',
  },
  statisticsByFiles: {
    files: '',
    extension: '',
    type: '',
    tree: '',
    removedTree: '',
    refactor: '',
  },
};

// Empty string skips the module. The same file name concatenates content from several modules.
const OUTPUT_FILES = {
  statisticsByCommits: {
    firstLastCommit: '',
    team: 'index.md',
    author: 'index.md',
    company: 'index.md',
    country: '',
    scope: '',
    type: 'tasks.md',
    timestamp: '',
    month: 'month.md',
    week: '',
    beautifulTaskNumbers: '',
    pr: '',
    tasks: 'tasks.md',
    release: 'CHANGELOG.md',
    scoring: '',
    taskCodes: 'departments.md',
    taskNumbersDate: '',
    absence: '',
    server: '',
    service: '',
    email: '',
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

function renderTableOfContents(contents = TABLE_OF_CONTENTS, outputFiles = OUTPUT_FILES) {
  const lines = ['## Contents', ''];
  let index = 1;

  Object.entries(contents).forEach(([section, items]) => {
    const sectionLines = [];

    if (items && typeof items === 'object' && !Array.isArray(items)) {
      Object.entries(items).forEach(([key, value]) => {
        if (!value) return;
        const fileName = outputFiles?.[section]?.[key];
        if (!fileName) return;
        sectionLines.push(`${index}) ${value || key} (${fileName})`);
        index += 1;
      });
    } else if (section) {
      sectionLines.push(section);
    }

    if (!sectionLines.length) return;

    lines.push(`### ${section}`, '', ...sectionLines, '');
  });

  return lines.join('\n').trim();
}

module.exports = {
  renderTableOfContents,
  TABLE_OF_CONTENTS,
  OUTPUT_FILES,
};
