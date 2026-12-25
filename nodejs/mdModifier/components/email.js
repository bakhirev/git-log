const { getTextBlock, formatDate, getItems } = require('../formatter');

const EMAIL_TYPES = {
  1: 'mail',
  2: 'company',
  3: 'account',
  4: 'github',
  5: 'network',
  6: 'device',
  7: 'unknown',
};

function modifyEmail(email) {
  return getItems(email).map((item) => getTextBlock({
    user: item.author,
    email: item.email,
    company: item.company,
    type: EMAIL_TYPES[item.type] || item.type,
    period: `${formatDate(item.from)} — ${formatDate(item.to)}`,
  })).join('\n\n');
}

module.exports = modifyEmail;
