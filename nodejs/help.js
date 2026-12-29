const HELP_TEXT = `Assayo — visualization and analysis of git log

Usage:
  npx assayo [options]

Options:
  --help       Show this help
  --console    Print the index.md summary to the console
  --json       Save JSON statistics to ./assayo
  --compact    Omit fileChanges from commits.json
  --xml        Save XML statistics to ./assayo
  --yaml       Save YAML statistics to ./assayo
  --toon       Save TOON statistics to ./assayo
  --markdown   Save Markdown reports to ./assayo/md
  --no-html    Do not copy the HTML report; still create ./assayo for data files
  --since DATE Keep commits at or after DATE (YYYY-MM-DD or ISO datetime)
  --until DATE Keep commits at or before DATE (YYYY-MM-DD or ISO datetime)
  --no-file    Do not save information about file changes in log
  --debug      Show information about log processing
`;

module.exports = {
  HELP_TEXT,
};
