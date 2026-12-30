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
const { toMarkdown } = require('./toMarkdown');
const {
  renderTableOfContents,
  TABLE_OF_CONTENTS,
  OUTPUT_FILES,
} = require('./contents');

const COMMIT_COMPONENT_MODIFIERS = {
  // firstLastCommit: modifyFirstLastCommit,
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
  // email: modifyEmail,
};

function getOutputFileName(section, componentName, outputFiles = OUTPUT_FILES) {
  const fileName = outputFiles?.[section]?.[componentName];
  return typeof fileName === 'string' ? fileName.trim() : '';
}

function appendModule(files, fileName, section, title, markdown) {
  if (!files[fileName]) {
    files[fileName] = { parts: [], lastSection: null };
  }

  const file = files[fileName];
  if (fileName === 'CHANGELOG.md') {
    file.parts.push(markdown);
    file.raw = true;
    return;
  }

  if (file.lastSection !== section) {
    file.parts.push('', `## ${section}`);
    file.lastSection = section;
  }

  file.parts.push('', `### ${title}`, '', markdown);
}

function collectCommitModules(commitsJson, files, outputFiles) {
  Object.entries(TABLE_OF_CONTENTS.statisticsByCommits).forEach(([componentName, title]) => {
    const fileName = getOutputFileName('statisticsByCommits', componentName, outputFiles);
    if (!fileName || !COMMIT_COMPONENT_MODIFIERS[componentName]) return;

    const markdown = COMMIT_COMPONENT_MODIFIERS[componentName](
      commitsJson[componentName], commitsJson,
    );
    if (!markdown) return;

    appendModule(
      files,
      fileName,
      'statisticsByCommits',
      title || componentName,
      markdown,
    );
  });
}

function collectFileModules(statisticsByFiles, files, outputFiles) {
  const filesJson = statisticsByFiles || {};

  Object.entries(TABLE_OF_CONTENTS.statisticsByFiles).forEach(([componentName, title]) => {
    const fileName = getOutputFileName('statisticsByFiles', componentName, outputFiles);
    if (!fileName) return;

    const markdown = toMarkdown(filesJson[componentName], 4);
    if (!markdown) return;

    appendModule(
      files,
      fileName,
      'statisticsByFiles',
      title || componentName,
      markdown,
    );
  });
}

function joinFileParts(fileName, file, tocFileName) {
  const parts = [];

  if (file.raw) {
    return `${file.parts.join('\n').trim()}\n`;
  }

  if (fileName === tocFileName) {
    parts.push('# Assayo report', '', renderTableOfContents(), '');
  }

  parts.push(...file.parts);
  return `${parts.join('\n').trim()}\n`;
}

function modifyMd(statisticsByCommits, statisticsByFiles, outputFiles = OUTPUT_FILES) {
  const files = {};

  collectCommitModules(statisticsByCommits || {}, files, outputFiles);
  collectFileModules(statisticsByFiles, files, outputFiles);

  const fileNames = Object.keys(files);
  const tocFileName = files['index.md'] ? 'index.md' : fileNames[0];
  const result = {};

  fileNames.forEach((fileName) => {
    result[fileName] = joinFileParts(fileName, files[fileName], tocFileName);
  });

  return result;
}

module.exports = modifyMd;
