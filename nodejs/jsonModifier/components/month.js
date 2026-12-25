function modifyMonth(month) {
  delete month.commits;
  return month;
}

module.exports = modifyMonth;
