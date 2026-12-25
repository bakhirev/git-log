"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByAuthors_instances, _StatisticsByAuthors_updateCommit, _StatisticsByAuthors_addNewCommit;
Object.defineProperty(exports, "__esModule", { value: true });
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
    getTotalInfo() {
        let totalDays = 0;
        let totalAuthors = 0;
        const refAuthorCommits = {};
        const refAuthorTasks = {};
        Array.from(this.commits.values()).forEach((item) => {
            totalDays += item.days.size;
            totalAuthors += 1;
            refAuthorCommits[item.author] = item.commits;
            refAuthorTasks[item.author] = item.tasks.size;
        });
        return {
            totalDays,
            totalAuthors,
            commitsByAuthor: refAuthorCommits,
            tasksByAuthor: refAuthorTasks,
        };
    }
}
_StatisticsByAuthors_instances = new WeakSet(), _StatisticsByAuthors_updateCommit = function _StatisticsByAuthors_updateCommit(statistic, commit) {
    statistic.commits += 1;
    statistic.days.add(commit.timestamp);
    if (commit.task)
        statistic.tasks.add(commit.task);
}, _StatisticsByAuthors_addNewCommit = function _StatisticsByAuthors_addNewCommit(commit) {
    this.commits.set(commit.author, {
        author: commit.author,
        commits: 1,
        days: new Set([commit.timestamp]),
        tasks: new Set(commit.task ? [commit.task] : []),
    });
};
exports.default = StatisticsByAuthors;
