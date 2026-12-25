"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByTaskCode_instances, _StatisticsByTaskCode_updateCommit, _StatisticsByTaskCode_addNewCommit;
Object.defineProperty(exports, "__esModule", { value: true });
class StatisticsByTaskCode {
    constructor(commit) {
        _StatisticsByTaskCode_instances.add(this);
        this.commits = new Map();
        this.addCommit(commit);
    }
    addCommit(commit) {
        if (!commit.taskCode)
            return;
        const statistic = this.commits.get(commit.taskCode);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByTaskCode_instances, "m", _StatisticsByTaskCode_updateCommit).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByTaskCode_instances, "m", _StatisticsByTaskCode_addNewCommit).call(this, commit);
        }
    }
    getTotalInfo() {
        return Array.from(this.commits.values())
            .map((item) => ({
            taskCode: item.taskCode,
            totalDaysWorked: item.days.size,
            totalTasks: item.tasks.size,
            totalAuthors: item.authors.size,
            authors: Array.from(item.authors),
            firstCommit: item.firstCommit,
            lastCommit: item.lastCommit,
        }))
            .filter((item) => item.totalDaysWorked > 1)
            .sort((itemA, itemB) => (itemB.totalDaysWorked - itemA.totalDaysWorked));
    }
}
_StatisticsByTaskCode_instances = new WeakSet(), _StatisticsByTaskCode_updateCommit = function _StatisticsByTaskCode_updateCommit(statistic, commit) {
    statistic.lastCommit = commit.milliseconds;
    statistic.days.add(commit.timestamp);
    if (commit.taskNumber)
        statistic.tasks.add(commit.taskNumber);
    if (commit.author)
        statistic.authors.add(commit.author);
}, _StatisticsByTaskCode_addNewCommit = function _StatisticsByTaskCode_addNewCommit(commit) {
    this.commits.set(commit.taskCode, {
        taskCode: commit.taskCode,
        firstCommit: commit.milliseconds,
        lastCommit: commit.milliseconds,
        days: new Set([commit.timestamp]),
        tasks: new Set(commit.taskNumber ? [commit.taskNumber] : []),
        authors: new Set(commit.author ? [commit.author] : []),
    });
};
exports.default = StatisticsByTaskCode;
