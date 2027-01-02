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
const modifyFiles = require('./files/files');
const modifyFileExtension = require('./files/extension');
const modifyFileType = require('./files/type');
const modifyRefactor = require('./files/refactor');
const { toMarkdown } = require('./toMarkdown');
const { OUTPUT_FILES } = require('./contents');
const { addTableOfContents } = require('./tableOfContents');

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

const FILE_COMPONENT_MODIFIERS = {
  files: modifyFiles,
  extension: modifyFileExtension,
  type: modifyFileType,
  refactor: modifyRefactor,
};

function getOutputFileName(section, componentName, outputFiles = OUTPUT_FILES) {
  const fileName = outputFiles?.[section]?.[componentName];
  return typeof fileName === 'string' ? fileName.trim() : '';
}

function appendModule(files, fileName, markdown) {
  if (!files[fileName]) {
    files[fileName] = { parts: [] };
  }

  const file = files[fileName];
  if (fileName === 'CHANGELOG.md') {
    file.parts.push(markdown);
    file.raw = true;
    return;
  }

  file.parts.push('', markdown);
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

    const modifier = FILE_COMPONENT_MODIFIERS[componentName];
    const markdown = modifier
      ? modifier(filesJson[componentName], filesJson)
      : toMarkdown(filesJson[componentName], 4);
    if (!markdown) return;

    appendModule(
      files,
      fileName,
      markdown,
    );
  });
}

function joinFileParts(file) {
  return `${file.parts.join('\n').trim()}\n`;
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
    result[fileName] = addTableOfContents(joinFileParts(files[fileName]));
  });

  return result;
}

module.exports = modifyMd;
