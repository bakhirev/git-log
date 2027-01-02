const { template } = require('../formatter');

const SUMMARY = `
       # Quality
       {br}
       {br}For the heuristic to work well, commits must be signed in the “Conventional Commits” format.
       The adherence coefficient is commits with the field divided by regular commits:
          with task {withTask} commits ({taskShare}),
          with type {withType} commits ({typeShare}),
          with scope {withScope} commits ({scopeShare}).
       Reference values:
          less than 0.5 is very poor (commit messages often omit the field, so the heuristic has little data),
          greater than 1 is very good (the heuristic works very accurately). The value can exceed 1 because system commits are also counted in the numerator.
       Regular commits {regularCommits}. System commits {systemCommits}. By author:
       {br}| author | task | type | scope |
       {br}| --- | --- | --- | --- |
       {br}{byAuthor}`;

function modify(data) {
  return template({
    ...data,
    byAuthor: template(data.byAuthor)
      .suffix()
      .string(`| {author} | {taskShare} | {typeShare} | {scopeShare} |`),
  }).string(SUMMARY);
}

module.exports = modify;
