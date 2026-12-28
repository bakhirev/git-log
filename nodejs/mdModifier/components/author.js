const { getListWithCount, template, formatDate, getSpace, getItems, getString } = require('../formatter');

const MAIN_TEXT = `
          {index}) {author} send {commits} commits (from {firstCommitTimestamp} to {lastCommitTimestamp},
          {totalDays} days on this project, {totalDaysWithCommits} days with commits, {totalDaysWithoutCommits}
          without commits) with the following types: {types}. The commits mentioned the following email addresses:
          {emails}. His location, judging by the time zone and email: {countries}.
          His companies, judging by the email: {companies}.`;

const ABOUT_MONEY = `
          Based on the number of days, the total amount spent on his salary was {totalMoney}$.
          Among them, payment for work on a day off {totalMoneyInWeekend}$, payment for days when
          there were no commits {totalMoneyLosses}$, with commits {totalMoneyWorked}$.`;

function getUserDescription(list, isAddMoney) {
  return getItems(list).map((item, index) => {
    const countries = template(item.countries || [])
      .string(`{title} (from {fromTimestamp}, timezone {fromTimezone})`);

    const companies = template(item.companies || [])
      .formatter({
        from: formatDate,
        to: formatDate,
      })
      .string(`{title} (from {from} to {to})`);

    return template({
      ...item,
      countries,
      companies,
      index: index + 1,
    })
      .formatter({
        types: getListWithCount,
        totalMoney: Math.ceil,
        totalMoneyInWeekend: Math.ceil,
        totalMoneyLosses: Math.ceil,
        totalMoneyWorked: Math.ceil,
      })
      .string(MAIN_TEXT + (isAddMoney ? ABOUT_MONEY : ''));
  }).join('\n');
}

function modifyAuthor(data) {
  let text = '';
  if (data?.employment?.active?.length) {
    const list = data.totalInfo.filter((user) => !user.isStaff && !user.isDismissed);
    text += `The employees who are working in this repository at the time the log is taken:\n${getUserDescription(list, true)}\n\n`;
  }
  if (data?.employment?.dismissed?.length) {
    const list = data.totalInfo.filter((user) => !user.isStaff && user.isDismissed);
    text += `The employees who worked in this repository some time ago:\n${getUserDescription(list, true)}\n\n`;
  }
  if (data?.employment?.staff?.length) {
    const list = data.totalInfo.filter((user) => user.isStaff);
    text += `The employees who make occasional commits but are not part of the core team:\n${getUserDescription(list, false)}\n\n`;
  }
  return text;




  // return author.totalInfo.map((user) => getTextBlock({
  //   device: user.device,
  //   'last country by timezone': user.lastCountry,
  //   'last company by email': user.lastCompany,
  // })).join('\n\n');
}

module.exports = modifyAuthor;
