const { getItems, getSpace, getString } = require('../formatter');

function modifyTasks(data) {
  const prefix = `${getSpace()}`;
  return getItems(data).map((item) => {
     return getString(
      `${prefix}{task} [{types}] [{scope}] - {description}. Pull requests: {prIds}. Release: {releaseIds}.`,
       item,
    )
  }).join('\n');


  // return getItems(tasks).map((item) => getTextBlock({
  //   commits: `${item.commits} (from ${formatDate(item.firstCommit)} to ${formatDate(item.lastCommit)})`,
  //   'first author': item.firstAuthor,
  //   authors: item.authors,
  //   'total days': item.totalDays,
  //   '  with commits': item.totalDaysWorked,
  //   '  in backlog': item.totalDaysInBacklog,
  // })).join('\n\n');
}

module.exports = modifyTasks;
