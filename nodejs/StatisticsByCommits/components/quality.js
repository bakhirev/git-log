const { increment } = require('../../Math');

function getShare(part, total) {
  return total ? Math.round((part / total) * 1000) / 1000 : 0;
}

class StatisticsByQuality {
  constructor() {
    this.commits = new Map();
    this.totalInfo = {};
  }

  clear() {
    this.commits.clear();
    this.totalInfo = {};
  }

  addCommit(commit) {
    const statistic = this.commits.get(commit.author);
    if (statistic) {
      this.#updateCommitByAuthor(statistic, commit);
    } else {
      this.#addCommitByAuthor(commit);
    }
  }

  #updateCommitByAuthor(statistic, commit) {
    statistic.author = commit.author;
    if (commit.commitType) {
      increment(statistic, 'systemCommits');
    } else {
      increment(statistic, 'regularCommits');
    }
    increment(statistic, 'withType', commit.type ? 1 : 0);
    increment(statistic, 'withTask', commit.task ? 1 : 0);
    increment(statistic, 'withScope', commit.scope ? 1 : 0);
  }

  #addCommitByAuthor(commit) {
    const statistic = {};
    this.#updateCommitByAuthor(statistic, commit);
    this.commits.set(commit.author, statistic);
  }

  updateTotalInfo() {
    const byAuthor = Array.from(this.commits.values())
      .sort((a, b) => a.regularCommits - b.regularCommits);

    const totalInfo = { byAuthor };
    byAuthor.forEach((author) => {
      increment(totalInfo, 'systemCommits', author.systemCommits);
      increment(totalInfo, 'regularCommits', author.regularCommits);
      increment(totalInfo, 'withType', author.withType);
      increment(totalInfo, 'withTask', author.withTask);
      increment(totalInfo, 'withScope', author.withScope);
      author.typeShare = getShare(author.withType, author.regularCommits);
      author.taskShare = getShare(author.withTask, author.regularCommits);
      author.scopeShare = getShare(author.withScope, author.regularCommits);
    });
    totalInfo.typeShare = getShare(totalInfo.withType, totalInfo.regularCommits);
    totalInfo.taskShare = getShare(totalInfo.withTask, totalInfo.regularCommits);
    totalInfo.scopeShare = getShare(totalInfo.withScope, totalInfo.regularCommits);

    this.totalInfo = totalInfo;
    this.commits = new Map();
  }
}

module.exports = StatisticsByQuality;
