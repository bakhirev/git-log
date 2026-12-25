const { getTextBlock, getList, getListWithCount } = require('../formatter');

function modifyAuthor(author) {
  return author.totalInfo.map((user) => getTextBlock({
    user: user.author,
    commits: user.commits,
    device: user.device,
    emails: user.emails,
    'first commit': user.firstCommitTimestamp,
    'last commit': user.lastCommitTimestamp,
    'total days in project': user.totalDays,
    '  with commits': user.totalDaysWithCommits,
    '  without commits': user.totalDaysWithoutCommits,
    'commit types': getListWithCount(user.types),
    'last country by timezone': user.lastCountry,
    'country by timezone': getList(
      user.countries,
      (country) => `${country.title} from ${country.fromTimestamp} (${country.fromTimezone})`,
    ),
    'last company by email': user.lastCompany,
    'companies by email': getList(
      user.companies,
      (company) => `${company.title} (from ${company.from} to ${company.to})`,
    ),
  })).join('\n\n');
}

module.exports = modifyAuthor;
