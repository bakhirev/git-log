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

const { HELP_TEXT } = require('./nodejs/help');

function wantsHelp(args) {
  return args.includes('--help') || args.includes('-h');
}

function printIndexMarkdown(reportData) {
  const modifyMd = require('./nodejs/mdModifier');
  const markdownFiles = modifyMd(
    reportData.modifiedCommitsJson,
    reportData.modifiedFilesJson,
  );
  const indexMarkdown = markdownFiles['index.md'] || '';
  process.stdout.write(indexMarkdown.endsWith('\n') ? indexMarkdown : `${indexMarkdown}\n`);
}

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

function getArgValue(args, name) {
  const prefix = `${name}=`;

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === name) {
      const value = args[i + 1];
      if (value == null || value === '' || String(value).startsWith('-')) {
        throw new Error(`${name} requires a value`);
      }
      return value;
    }
    if (typeof arg === 'string' && arg.startsWith(prefix)) {
      const value = arg.slice(prefix.length);
      if (!value) {
        throw new Error(`${name} requires a value`);
      }
      return value;
    }
  }

  return undefined;
}

function quoteArg(value) {
  return `"${String(value).replace(/"/g, '')}"`;
}

function getSaveLogCommand(fileName) {
  const raw = argv.includes('--no-file') ? '' : '--raw --numstat';
  const since = getArgValue(argv, '--since');
  const until = getArgValue(argv, '--until');
  const author = getArgValue(argv, '--author');
  const branch = getArgValue(argv, '--branch');
  const pathFilter = getArgValue(argv, '--path');
  const revision = branch ? quoteArg(branch) : '--all';
  const extra = [];

  if (since) extra.push(`--since=${quoteArg(since)}`);
  if (until) extra.push(`--until=${quoteArg(until)}`);
  if (author) extra.push(`--author=${quoteArg(author)}`);

  const filters = extra.length ? ` ${extra.join(' ')}` : '';
  const pathspec = pathFilter ? ` -- ${quoteArg(pathFilter)}` : '';

  return `git --no-pager log ${raw} --oneline ${revision} --reverse --date=iso-strict --pretty=format:"%ad>%aN>%aE>%s"${filters}${pathspec} > ${fileName}`;
}

(async function main() {
  process.on("uncaughtException", onFatalError);
  process.on("unhandledRejection", onFatalError);

  if (wantsHelp(argv)) {
    process.stdout.write(HELP_TEXT);
    return;
  }

  // folder, when library was saved
  const SOURCE_DIR = 'assayo';
  const SOURCE_PATH = __dirname;

  // folder, when user run library
  const DIST_DIR = 'assayo';
  const DIST_PATH = process.cwd();

  // 1. Copy folder ./assayo from package to ./assayo in project
  const source = path.resolve(SOURCE_PATH, SOURCE_DIR);
  const target = path.resolve(DIST_PATH, DIST_DIR);
  const skipHtml = argv.includes('--no-html');
  if (skipHtml) {
    fs.mkdirSync(target, { recursive: true });
    showMessage('directory for data files was be created');
  } else {
    const copy = `cp -r ${source} ${target}`;
    await asyncExec(copy);
    showMessage('directory with HTML report was be created');
  }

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

  // 4. If --json, --xml, --yaml, --toon, --markdown, --changelog or --console is set, parse git log and save statistics
  const wantCompact = argv.includes('--compact');
  const wantJson = argv.includes('--json') || wantCompact;
  const wantXml = argv.includes('--xml');
  const wantYaml = argv.includes('--yaml');
  const wantToon = argv.includes('--toon');
  const wantMarkdown = argv.includes('--markdown');
  const wantChangelog = argv.includes('--changelog');
  const wantConsole = argv.includes('--console');
  if (wantJson || wantXml || wantYaml || wantToon || wantMarkdown || wantChangelog || wantConsole) {
    const { collectReportData, writeJsonReport } = require('./nodejs/createJsonReport');
    const jsonDir = path.resolve('./', DIST_DIR);
    const reportData = collectReportData(content);

    if (wantJson) {
      showMessage('json report was be started');
      writeJsonReport(reportData, jsonDir, { compact: wantCompact });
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

    if (wantChangelog && !wantMarkdown) {
      showMessage('changelog was be started');
      const { writeChangelogReport } = require('./nodejs/createMarkdownReport');
      writeChangelogReport(reportData, jsonDir);
      showMessage('changelog was saved');
    }

    if (wantConsole) {
      showMessage('console report was be started');
      printIndexMarkdown(reportData);
      showMessage('console report was printed');
    }

    if (wantJson || wantXml || wantYaml || wantToon || wantMarkdown) {
      showMessage('schema files were be started');
      const { copySchemas } = require('./nodejs/copySchemas');
      copySchemas(jsonDir);
      showMessage('schema files were saved');

      showMessage('llms.txt was be started');
      const { writeLlmsFile } = require('./nodejs/llms');
      writeLlmsFile(jsonDir, {
        json: wantJson,
        xml: wantXml,
        yaml: wantYaml,
        toon: wantToon,
        markdown: wantMarkdown,
      });
      showMessage('llms.txt was saved');
    }
  }

}()).catch(onFatalError);
