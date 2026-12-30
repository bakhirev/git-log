const { template, formatMonth, getListWithCount } = require('../formatter');

const SUMMARY = `
       For the heuristic to work well, commits must be signed in the “Conventional Commits” format.
       The adherence coefficient for this practice for commits in this repository:
          with task {withTask} commits ({taskShare}),
          with type {withType} commits ({typeShare}),
          with scope {withScope} commits ({scopeShare}).
       Reference values:
          less than 0.5 is very poor (users do not fill in the data, the heuristic misses),
          greater than 1 is very good (the heuristic works very accurately).
       Regular commits {regularCommits}. System commits {systemCommits}. By author:
       {br}|| author || task || type || scope ||
       {br}| --- | --- | --- | --- |
       {byAuthor}`;

function modify(data) {
  return template(data)
    .formatter({
      byAuthor: (days) => template(days)
        .suffix()
        .string(`{br}| {author} | {taskShare} | {typeShare} | {scopeShare} |`),
    })
    .suffix('\n\n')
    .string(SUMMARY);
}

module.exports = modify;
