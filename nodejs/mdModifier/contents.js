const TABLE_OF_CONTENTS = {
  statisticsByCommits: {
    firstLastCommit: '',
    team: 'Common information about repository',
    author: 'Users who take commits',
    company: 'Companies where the users worked',
    country: '',
    scope: '',
    type: '',
    timestamp: '',
    month: '',
    week: '',
    beautifulTaskNumbers: '',
    pr: '',
    tasks: 'List of tasks',
    release: '',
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

function renderTableOfContents(contents = TABLE_OF_CONTENTS) {
  const lines = ['## Contents', ''];

  Object.entries(contents).forEach(([section, items]) => {
    lines.push(`### ${section}`, '');

    if (items && typeof items === 'object' && !Array.isArray(items)) {
      Object.entries(items).forEach(([key, value], index) => {
        if (!value) return;
        lines.push(`${lines.length + 1}) ${value || key}`);
      });
    } else {
      lines.push(section);
    }

    lines.push('');
  });

  return lines.join('\n').trim();
}

module.exports = {
  renderTableOfContents,
  TABLE_OF_CONTENTS,
};
