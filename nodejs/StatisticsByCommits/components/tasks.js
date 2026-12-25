"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByTasks_instances, _StatisticsByTasks_updateCommit, _StatisticsByTasks_addNewCommit;
Object.defineProperty(exports, "__esModule", { value: true });
const Math_1 = require("../../Math");
const getClearTaskMessage_1 = require("../helpers/getClearTaskMessage");
class StatisticsByTasks {
    constructor() {
        _StatisticsByTasks_instances.add(this);
        this.commits = new Map();
        this.totalInfo = [];
        this.totalInfoByName = new Map();
        this.longTaskByAuthor = {};
    }
    clear() {
        this.commits.clear();
        this.totalInfo = [];
        this.totalInfoByName.clear();
        this.longTaskByAuthor = {};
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
    updateTotalInfo() {
        this.totalInfo = Array.from(this.commits.values())
            .map((item) => {
            const milliseconds = Array.from(item.milliseconds);
            const firstCommit = milliseconds[0];
            const lastCommit = milliseconds[milliseconds.length - 1];
            const scope = Array.from(item.scope.values());
            const types = Array.from(item.types.values());
            const taskDescription = [];
            const commits = item.commits.map((commit) => {
                const description = (0, getClearTaskMessage_1.getClearTaskMessage)(commit.message, item.task, types, scope);
                taskDescription.push(description);
                return {
                    milliseconds: commit.milliseconds,
                    author: commit.author,
                    description,
                };
            });
            const data = {
                task: item.task,
                taskCode: item.taskCode,
                taskNumber: item.taskNumber,
                commits,
                description: Array.from(new Set(taskDescription)).join(', '),
                firstAuthor: item.firstAuthor,
                authors: item.authors,
                totalAuthors: item.authors.size,
                scope,
                types,
                firstCommit,
                lastCommit,
                totalDays: (0, Math_1.getDaysFromTo)(firstCommit, lastCommit),
                totalDaysWorked: item.days.size,
                totalDaysInBacklog: 1,
                milliseconds,
                prIds: [],
                releaseIds: new Set(),
                createdBefore: firstCommit,
            };
            this.totalInfoByName.set(item.task, data);
            return data;
        })
            .sort((dotA, dotB) => dotB.lastCommit - dotA.lastCommit);
        this.commits.clear();
    }
    updateTotalInfo2() {
        this.totalInfo.forEach((task) => {
            task.releaseIds = Array.from(task.releaseIds);
        });
    }
}
_StatisticsByTasks_instances = new WeakSet(), _StatisticsByTasks_updateCommit = function _StatisticsByTasks_updateCommit(statistic, commit) {
    statistic.commits.push(commit);
    statistic.messages.add(commit.message);
    statistic.authors.add(commit.author);
    statistic.days.add(commit.timestamp);
    if (commit.scope)
        statistic.scope.add(commit.scope);
    if (commit.type)
        statistic.types.add(commit.type);
    statistic.milliseconds.add(commit.milliseconds);
}, _StatisticsByTasks_addNewCommit = function _StatisticsByTasks_addNewCommit(commit) {
    this.commits.set(commit.task, {
        task: commit.task,
        taskCode: commit.taskCode,
        taskNumber: commit.taskNumber,
        commits: [commit],
        firstAuthor: commit.author,
        messages: new Set([commit.message]),
        authors: new Set([commit.author]),
        days: new Set([commit.timestamp]),
        scope: new Set(commit.scope ? [commit.scope] : []),
        types: new Set(commit.type ? [commit.type] : []),
        milliseconds: new Set([commit.milliseconds]),
    });
};
exports.default = StatisticsByTasks;
