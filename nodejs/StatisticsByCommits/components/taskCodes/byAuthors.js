var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByAuthors_instances, _StatisticsByAuthors_updateCommit, _StatisticsByAuthors_addNewCommit;
const { getDaysBetween, incrementUniqValues, createUniqValues } = require("../../helpers");
class StatisticsByAuthors {
    constructor(commit) {
        _StatisticsByAuthors_instances.add(this);
        this.commits = new Map();
        this.addCommit(commit);
    }
    addCommit(commit) {
        if (!commit.author)
            return;
        const statistic = this.commits.get(commit.author);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByAuthors_instances, "m", _StatisticsByAuthors_updateCommit).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByAuthors_instances, "m", _StatisticsByAuthors_addNewCommit).call(this, commit);
        }
    }
    getTotalInfo(statisticsByAuthor) {
        const order = statisticsByAuthor.list;
        return Array.from(this.commits.values())
            .map((item) => ({
            author: item.author,
            totalDays: item.days.size,
            totalDaysInProject: getDaysBetween(item.firstCommit, item.lastCommit),
            totalTasks: item.tasks.size,
            firstCommit: item.firstCommit,
            lastCommit: item.lastCommit,
        }))
            .sort((itemA, itemB) => (order.indexOf(itemA.author) - order.indexOf(itemB.author)));
    }
}
_StatisticsByAuthors_instances = new WeakSet(), _StatisticsByAuthors_updateCommit = function _StatisticsByAuthors_updateCommit(statistic, commit) {
    incrementUniqValues(statistic.days, commit.timestamp);
    incrementUniqValues(statistic.tasks, commit.taskNumber);
    statistic.lastCommit = commit.milliseconds;
}, _StatisticsByAuthors_addNewCommit = function _StatisticsByAuthors_addNewCommit(commit) {
    this.commits.set(commit.author, {
        author: commit.author,
        days: createUniqValues(commit.timestamp),
        tasks: createUniqValues(commit.taskNumber),
        firstCommit: commit.milliseconds,
        lastCommit: commit.milliseconds,
    });
};

module.exports = StatisticsByAuthors;
