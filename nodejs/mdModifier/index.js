const modifyAuthor = require('./components/author');
const modifyCompany = require('./components/company');
const modifyTeam = require('./components/team');
const modifyScope = require('./components/scope');
const modifyType = require('./components/type');
const modifyTimestamp = require('./components/timestamp');
const modifyMonth = require('./components/month');
const modifyWeek = require('./components/week');
const modifyPr = require('./components/pr');
const modifyTasks = require('./components/tasks');
const modifyRelease = require('./components/release');
const modifyTaskCodes = require('./components/taskCodes');
const modifyTaskNumbersDate = require('./components/taskNumbersDate');
const modifyAbsence = require('./components/absence');
const modifyServer = require('./components/server');
const modifyService = require('./components/service');
const modifyEmail = require('./components/email');
const modifyQuality = require('./components/quality');
const { toMarkdown } = require('./toMarkdown');
const { OUTPUT_FILES } = require('./contents');

const COMMIT_COMPONENT_MODIFIERS = {
  author: modifyAuthor,
  company: modifyCompany,
  team: modifyTeam,
  scope: modifyScope,
  type: modifyType,
  quality: modifyQuality,
  timestamp: modifyTimestamp,
  month: modifyMonth,
  week: modifyWeek,
  pr: modifyPr,
  tasks: modifyTasks,
  release: modifyRelease,
  taskCodes: modifyTaskCodes,
  taskNumbersDate: modifyTaskNumbersDate,
  absence: modifyAbsence,
  server: modifyServer,
  service: modifyService,
  email: modifyEmail,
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
  const commitModules = outputFiles?.statisticsByCommits || {};

  Object.keys(commitModules).forEach((componentName) => {
    const fileName = getOutputFileName('statisticsByCommits', componentName, outputFiles);
    if (!fileName || !COMMIT_COMPONENT_MODIFIERS[componentName]) return;

    const markdown = COMMIT_COMPONENT_MODIFIERS[componentName](
      commitsJson[componentName],
      commitsJson,
    );
    if (!markdown) return;

    appendModule(
      files,
      fileName,
      'statisticsByCommits',
      componentName,
      markdown,
    );
  });
}

function collectFileModules(statisticsByFiles, files, outputFiles) {
  const filesJson = statisticsByFiles || {};
  const fileModules = outputFiles?.statisticsByFiles || {};

  Object.keys(fileModules).forEach((componentName) => {
    const fileName = getOutputFileName('statisticsByFiles', componentName, outputFiles);
    if (!fileName) return;

    const markdown = toMarkdown(filesJson[componentName], 4);
    if (!markdown) return;

    appendModule(
      files,
      fileName,
      'statisticsByFiles',
      componentName,
      markdown,
    );
  });
}

function joinFileParts(fileName, file) {
  if (file.raw) {
    return `${file.parts.join('\n').trim()}\n`;
  }

  const parts = [];
  if (fileName === 'index.md') {
    parts.push('# Assayo report');
  }

  parts.push(...file.parts);
  return `${parts.join('\n').trim()}\n`;
}

function modifyMd(statisticsByCommits, statisticsByFiles, outputFiles = OUTPUT_FILES) {
  const files = {};

  Object.keys(outputFiles || {}).forEach((section) => {
    if (section === 'statisticsByCommits') {
      collectCommitModules(statisticsByCommits || {}, files, outputFiles);
      return;
    }
    if (section === 'statisticsByFiles') {
      collectFileModules(statisticsByFiles, files, outputFiles);
    }
  });

  const result = {};
  Object.keys(files).forEach((fileName) => {
    result[fileName] = joinFileParts(fileName, files[fileName]);
  });

  return result;
}

module.exports = modifyMd;
