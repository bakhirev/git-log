#!/usr/bin/env node

const fs = require('node:fs');
const { promisify, format } = require('node:util');
const { argv } = require('node:process');
const { exec } = require('node:child_process');
const path = require('node:path');

const asyncExec = promisify(exec);

const showMessage = argv.includes('--debug')
  ? (m) => console.log(`Assayo: ${m}`)
  : () => {};

function getErrorMessage(error) {
  if (typeof error !== "object" || error === null) {
    return String(error);
  }
  if (typeof error.stack === "string") {
    return error.stack;
  }
  return format("%o", error);
}

function onFatalError(error) {
  process.exitCode = 2;
  const message = getErrorMessage(error) || 'error';
  console.error(`Assayo: ${message}`);
}

function getSaveLogCommand(fileName) {
  const raw = argv.includes('--no-file') ? '' : '--raw --numstat';
  return `git --no-pager log ${raw} --oneline --all --reverse --date=iso-strict --pretty=format:"%ad>%aN>%aE>%s" > ${fileName}`;
}

(async function main() {
  process.on("uncaughtException", onFatalError);
  process.on("unhandledRejection", onFatalError);

  // folder, when library was saved
  const SOURCE_DIR = 'assayo';
  const SOURCE_PATH = __dirname;

  // folder, when user run library
  const DIST_DIR = 'assayo';
  const DIST_PATH = process.cwd();

  // 1. Copy folder ./assayo from package to ./assayo in project
  const source = path.resolve(SOURCE_PATH, SOURCE_DIR);
  const target = path.resolve(DIST_PATH, DIST_DIR);
  const copy = `cp -r ${source} ${target}`;
  await asyncExec(copy);
  showMessage('directory with HTML report was be created');

  // 2. Run "git log" and save output in file ./assayo/log.txt
  showMessage('reading git log was be started');
  const fileName =  path.resolve('./', DIST_DIR, 'log.txt');
  const command = getSaveLogCommand(fileName);
  await asyncExec(command);
  showMessage('the file with git log was be saved');

  // 3. Replace symbols in ./assayo/log.txt
  const content = fs.readFileSync(fileName, "utf8")
    .replace(/`/gim, '')
    .replace(/\$/gim, 'S');
  fs.writeFileSync(fileName, `R(f\`${content}\`);`);

  // 4. If --json, --xml, --yaml, --toon or --markdown is set, parse git log and save statistics
  const wantJson = argv.includes('--json');
  const wantXml = argv.includes('--xml');
  const wantYaml = argv.includes('--yaml');
  const wantToon = argv.includes('--toon');
  const wantMarkdown = argv.includes('--markdown');
  if (wantJson || wantXml || wantYaml || wantToon || wantMarkdown) {
    const { collectReportData, writeJsonReport } = require('./nodejs/createJsonReport');
    const jsonDir = path.resolve('./', DIST_DIR);
    const reportData = collectReportData(content);

    if (wantJson) {
      showMessage('json report was be started');
      writeJsonReport(reportData, jsonDir);
      showMessage('json files were saved');
    }

    if (wantXml) {
      showMessage('xml report was be started');
      const { writeXmlReport } = require('./nodejs/createXmlReport');
      writeXmlReport(reportData, jsonDir);
      showMessage('xml files were saved');
    }

    if (wantYaml) {
      showMessage('yaml report was be started');
      const { writeYamlReport } = require('./nodejs/createYamlReport');
      writeYamlReport(reportData, jsonDir);
      showMessage('yaml files were saved');
    }

    if (wantToon) {
      showMessage('toon report was be started');
      const { writeToonReport } = require('./nodejs/createToonReport');
      writeToonReport(reportData, jsonDir);
      showMessage('toon files were saved');
    }

    if (wantMarkdown) {
      showMessage('markdown report was be started');
      const { writeMarkdownReport } = require('./nodejs/createMarkdownReport');
      writeMarkdownReport(reportData, jsonDir);
      showMessage('markdown files were saved');
    }
  }

}()).catch(onFatalError);
