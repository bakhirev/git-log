const { template, formatDate, getItems } = require('../formatter');

const TEXT = `
          Pull request {pr} "{description}" was created by {author} from {company} for task {task}
          on {created} and merged on {merged} (branch {branch}). It spent {daysInReview} days in
          review, {daysWorkOnTask} days of work on the task and {daysAwaitRelease} days waiting
          for release. Types: {types}. Scope: {scope}.`;

function modifyPr(data) {
  return getItems(data).map((item) => template({
    ...item,
    pr: item.prExternalId || item.prId,
    created: formatDate(item.dateCreate),
    merged: formatDate(item.dateMergeFull || item.dateMerge),
    daysAwaitRelease: item.daysAwaitRelease,
    types: item.types?.length ? item.types : undefined,
    scope: item.scope?.length ? item.scope : undefined,
  }).string(TEXT)).join('\n');
}

module.exports = modifyPr;
