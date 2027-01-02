const { template, formatDate, getItems } = require('../formatter');

const REPOSITORY = `# Repository location{br}{br}Most likely, the project hasn’t changed the repository location.`;
const REPOSITORIES = `# Repository location{br}{br}It is likely that the project changed the repository location:`;
const DESCRIPTION = `- {type}: {commits} commits, from {from} to {to};`;

function modify(data) {
  if (!data || data.length <= 1) {
    return template().string(REPOSITORY);
  }
  return template().string(REPOSITORIES) + template(getItems(data))
    .formatter({
      type: (value) => value === 'PR_BITBUCKET' ? 'Bitbucket' : 'GitHub',
      from: formatDate,
      to: formatDate,
    })
    .suffix()
    .string(DESCRIPTION);
}

module.exports = modify;
