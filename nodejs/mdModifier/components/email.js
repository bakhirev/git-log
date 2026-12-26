const { template, formatDate, getItems } = require('../formatter');

const EMAIL_TYPES = {
  1: 'mail',
  2: 'company',
  3: 'account',
  4: 'github',
  5: 'network',
  6: 'device',
  7: 'unknown',
};

const TEXT = `
          {author} used the {type} email {email} from {company} between {from} and {to}.`;

function modifyEmail(data) {
  return getItems(data).map((item) => template({
    ...item,
    type: EMAIL_TYPES[item.type] || item.type,
    from: formatDate(item.from),
    to: formatDate(item.to),
  }).string(TEXT)).join('\n');
}

module.exports = modifyEmail;
