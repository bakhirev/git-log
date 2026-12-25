"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByTasks_instances, _StatisticsByTasks_updateCommit, _StatisticsByTasks_addNewCommit;
Object.defineProperty(exports, "__esModule", { value: true });
const Math_1 = require("../../../Math");
const helpers_1 = require("../../helpers");
class StatisticsByTasks {
    constructor(commit) {
        _StatisticsByTasks_instances.add(this);
        this.commits = new Map();
        this.addCommit(commit);
    }
    addCommit(commit) {
        if (!commit.task)
            return;
        const statistic = this.commits.get(commit.task);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByTasks_instances, "m", _StatisticsByTasks_updateCommit).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByTasks_instances, "m", _StatisticsByTasks_addNewCommit).call(this, commit);
        }
    }
    getTotalInfo(totalDaysWithCommits) {
        const list = Array.from(this.commits.values());
        const totalTasks = list.length;
        const totalTaskInChanges = new Math_1.WeightedAverage();
        const totalTaskInCommits = new Math_1.WeightedAverage();
        const totalTaskInFiles = new Math_1.WeightedAverage();
        list.forEach((item) => {
            totalTaskInChanges.update(item.changes);
            totalTaskInCommits.update(item.commits);
            totalTaskInFiles.update(item.files.size);
        });
        this.commits.clear();
        const removeExtremeValuesFunc = (0, Math_1.getRemoveExtremeValuesFunc)(10, 'desc');
        return {
            totalTasks,
            totalTaskInDay: totalTasks / totalDaysWithCommits,
            totalTaskInChanges: totalTaskInChanges.get(),
            totalTaskInCommits: totalTaskInCommits.get(removeExtremeValuesFunc),
            totalTaskInFiles: totalTaskInFiles.get(removeExtremeValuesFunc),
        };
    }
}
_StatisticsByTasks_instances = new WeakSet(), _StatisticsByTasks_updateCommit = function _StatisticsByTasks_updateCommit(statistic, commit) {
    statistic.commits += 1;
    (0, helpers_1.incrementUniqValues)(statistic.days, commit.timestamp);
    statistic.changes += commit.added + commit.changes - commit.removed;
    commit.fileChanges.forEach((item) => {
        statistic.files.add(item.id);
    });
}, _StatisticsByTasks_addNewCommit = function _StatisticsByTasks_addNewCommit(commit) {
    const fileIds = commit.fileChanges.map((item) => item.id);
    this.commits.set(commit.task, {
        commits: 1,
        days: (0, helpers_1.createUniqValues)(commit.timestamp),
        changes: commit.added + commit.changes - commit.removed,
        files: new Set(fileIds),
    });
};
exports.default = StatisticsByTasks;
