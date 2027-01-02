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

const SUMMARY = `
       # Email addresses
       {br}{br}A list of all email addresses and the periods during which they were used.{br}`;
const TEXT = `- {author} used email "{email}" ({type}{company}) between {from} and {to};`;

function modify(data) {
  return template().string(SUMMARY) + template(getItems(data))
    .formatter({
      type: (type) => EMAIL_TYPES[type] || type,
      company: (company) => {
        const name = String(company || '').trim();
        return name ? ` ${name}` : '';
      },
      from: formatDate,
      to: formatDate,
    })
    .suffix()
    .string(TEXT);
}

module.exports = modify;
