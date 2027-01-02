const REPORT_TITLE = 'Assayo report';
const CONTENTS_TITLE = 'Contents';

const HEADING_LINE = /^(#{1,6})\s+(.*)$/;

function parseHeading(line) {
  const match = HEADING_LINE.exec(line);
  if (!match) return null;
  return {
    level: match[1].length,
    text: match[2].trim(),
  };
}

function collectHeadings(markdown) {
  return String(markdown || '')
    .split(/\r?\n/)
    .map(parseHeading)
    .filter(Boolean);
}

function increaseHeadingLevels(markdown) {
  return String(markdown || '')
    .split(/\r?\n/)
    .map((line) => (parseHeading(line) ? `#${line}` : line))
    .join('\n');
}

function renderTableOfContents(headings) {
  const lines = [`## ${CONTENTS_TITLE}`];
  const openLevels = [];

  headings.forEach((heading) => {
    while (openLevels.length && openLevels[openLevels.length - 1] >= heading.level) {
      openLevels.pop();
    }
    lines.push(`${'  '.repeat(openLevels.length)}- ${heading.text}`);
    openLevels.push(heading.level);
  });

  return lines.join('\n');
}

function addTableOfContents(markdown) {
  const headings = collectHeadings(markdown);
  const body = increaseHeadingLevels(markdown).trim();
  const toc = renderTableOfContents(headings);

  return [`# ${REPORT_TITLE}`, '', toc, '', body, ''].join('\n');
}

module.exports = {
  REPORT_TITLE,
  CONTENTS_TITLE,
  addTableOfContents,
};
