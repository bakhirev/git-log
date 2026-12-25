const modifyFirstLastCommit = require('./components/firstLastCommit');
const modifyAuthor = require('./components/author');
const modifyCompany = require('./components/company');
const modifyCountry = require('./components/country');
const modifyTeam = require('./components/team');
const modifyScope = require('./components/scope');
const modifyType = require('./components/type');
const modifyTimestamp = require('./components/timestamp');
const modifyMonth = require('./components/month');
const modifyWeek = require('./components/week');
const modifyBeautifulTaskNumbers = require('./components/beautifulTaskNumbers');
const modifyPr = require('./components/pr');
const modifyTasks = require('./components/tasks');
const modifyRelease = require('./components/release');
const modifyScoring = require('./components/scoring');
const modifyTaskCodes = require('./components/taskCodes');
const modifyTaskNumbersDate = require('./components/taskNumbersDate');
const modifyAbsence = require('./components/absence');
const modifyServer = require('./components/server');
const modifyService = require('./components/service');
const modifyEmail = require('./components/email');

const COMMIT_COMPONENT_MODIFIERS = {
  firstLastCommit: modifyFirstLastCommit,
  author: modifyAuthor,
  company: modifyCompany,
  country: modifyCountry,
  team: modifyTeam,
  scope: modifyScope,
  type: modifyType,
  timestamp: modifyTimestamp,
  month: modifyMonth,
  week: modifyWeek,
  beautifulTaskNumbers: modifyBeautifulTaskNumbers,
  pr: modifyPr,
  tasks: modifyTasks,
  release: modifyRelease,
  scoring: modifyScoring,
  taskCodes: modifyTaskCodes,
  taskNumbersDate: modifyTaskNumbersDate,
  absence: modifyAbsence,
  server: modifyServer,
  service: modifyService,
  email: modifyEmail,
};

function modifyJson(statisticsByCommits, statisticsByFiles) {
  const commitsJson = { ...(statisticsByCommits || {}) };

  Object.keys(COMMIT_COMPONENT_MODIFIERS).forEach((componentName) => {
    commitsJson[componentName] = COMMIT_COMPONENT_MODIFIERS[componentName](
      commitsJson[componentName],
    );
  });

  return [commitsJson, statisticsByFiles];
}

module.exports = modifyJson;
