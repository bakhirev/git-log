"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByTaskNumbersDate_instances, _StatisticsByTaskNumbersDate_updateCommit, _StatisticsByTaskNumbersDate_addNewCommit;
Object.defineProperty(exports, "__esModule", { value: true });
const formatter_1 = require("../../formatter");
function getDaysFromTo(dateCreate, dateMerge) {
    const delta = dateMerge - dateCreate;
    if (delta < formatter_1.ONE_DAY)
        return 1;
    return Math.round(delta / formatter_1.ONE_DAY);
}
class StatisticsByTaskNumbersDate {
    constructor() {
        _StatisticsByTaskNumbersDate_instances.add(this);
        this.commits = new Map();
    }
    clear() {
        this.commits.clear();
    }
    addCommit(commit) {
        if (!commit.taskCode || !commit.taskNumber)
            return;
        const statistic = this.commits.get(commit.taskCode);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByTaskNumbersDate_instances, "m", _StatisticsByTaskNumbersDate_updateCommit).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByTaskNumbersDate_instances, "m", _StatisticsByTaskNumbersDate_addNewCommit).call(this, commit);
        }
    }
    updateTotalInfo(statisticsByTasks) {
        Array.from(this.commits.values()).forEach((dot) => {
            const taskNumbers = Array.from(dot.taskNumbers.entries())
                .sort((a, b) => Number(a[0]) - Number(b[0]))
                .reverse();
            taskNumbers.forEach((item, index) => {
                const next = taskNumbers[index + 1];
                if (!next)
                    return;
                if (next[1].milliseconds <= item[1].milliseconds)
                    return;
                next[1].milliseconds = item[1].milliseconds;
                const task = statisticsByTasks.totalInfoByName.get(next[1].task);
                if (!task)
                    return;
                task.createdBefore = item[1].milliseconds;
                task.totalDaysInBacklog = getDaysFromTo(task.createdBefore, task.firstCommit);
            });
        });
        this.commits.clear();
    }
}
_StatisticsByTaskNumbersDate_instances = new WeakSet(), _StatisticsByTaskNumbersDate_updateCommit = function _StatisticsByTaskNumbersDate_updateCommit(statistic, commit) {
    if (statistic.taskNumbers.has(commit.taskNumber))
        return;
    statistic.taskNumbers.set(commit.taskNumber, {
        task: commit.task,
        milliseconds: commit.milliseconds,
    });
}, _StatisticsByTaskNumbersDate_addNewCommit = function _StatisticsByTaskNumbersDate_addNewCommit(commit) {
    const taskNumbers = new Map();
    taskNumbers.set(commit.taskNumber, {
        task: commit.task,
        milliseconds: commit.milliseconds,
    });
    this.commits.set(commit.taskCode, {
        taskCode: commit.taskCode,
        taskNumbers,
    });
};
exports.default = StatisticsByTaskNumbersDate;
