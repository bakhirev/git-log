const { template, formatDate, getItems } = require('../formatter');

const REPOSITORY = `Most likely, the project hasn’t changed the repository location.`;
const REPOSITORIES = `It is likely that the project changed the repository location:`;
const DESCRIPTION = `- like "{type}": {commits} commits, from {from} to {to};`;

function modify(data) {
  if (!data || data.length === 1) {
    return REPOSITORY;
  }
  return REPOSITORIES + getItems(data).map((item) => (
    template(item)
      .formatter({
        type: (value) => value === 'PR_BITBUCKET' ? 'Bitbucket' : 'Github',
        from: formatDate,
        to: formatDate,
      })
      .suffix()
      .string(DESCRIPTION)
  )).join('\n');
}

module.exports = modify;
