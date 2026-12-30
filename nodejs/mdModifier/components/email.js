const { template, formatDate } = require('../formatter');

const EMAIL_TYPES = {
  1: 'mail',
  2: 'company',
  3: 'account',
  4: 'github',
  5: 'network',
  6: 'device',
  7: 'unknown',
};

const COMMON = `A list of all email addresses and the periods during which they were used.\n\n`;
const TEXT = `- {author} used email "{email}" ({type}{company}) between {from} and {to};`;

function modifyEmail(data) {
  return COMMON + template(data)
    .formatter({
      type: (type) => EMAIL_TYPES[type] || type,
      company: (company) => company ? ` ${company}` : '',
      from: formatDate,
      to: formatDate,
    })
    .string(TEXT);
}

module.exports = modifyEmail;
