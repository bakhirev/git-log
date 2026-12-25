"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _StatisticsByTaskCodes_instances, _StatisticsByTaskCodes_updateCommitByTaskCode, _StatisticsByTaskCodes_addCommitByTaskCode;
Object.defineProperty(exports, "__esModule", { value: true });
const formatter_1 = require("../../../formatter");
const Math_1 = require("../../../Math");
const byAuthors_1 = __importDefault(require("./byAuthors"));
const byNumbers_1 = __importDefault(require("./byNumbers"));
const helpers_1 = require("../../helpers");
class StatisticsByTaskCodes {
    constructor() {
        _StatisticsByTaskCodes_instances.add(this);
        this.commits = new Map();
        this.totalInfo = [];
        this.totalInfoByName = new Map();
    }
    clear() {
        this.commits.clear();
        this.totalInfo = [];
        this.totalInfoByName.clear();
    }
    addCommit(commit) {
        if (!commit.taskCode)
            return;
        const statistic = this.commits.get(commit.taskCode);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByTaskCodes_instances, "m", _StatisticsByTaskCodes_updateCommitByTaskCode).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByTaskCodes_instances, "m", _StatisticsByTaskCodes_addCommitByTaskCode).call(this, commit);
        }
    }
    updateTotalInfo(statisticsByAuthor, lastCommit) {
        const dismissedLimit = lastCommit?.milliseconds - 60 * formatter_1.ONE_DAY;
        this.totalInfo = Array.from(this.commits.values())
            .filter((item) => item.commits > 3)
            .map((item) => {
            const authors = item.authors.getTotalInfo(statisticsByAuthor);
            const months = item.months.getTotalInfo(statisticsByAuthor, item.tasks);
            const data = {
                taskCode: item.taskCode,
                tasks: item.tasks.size,
                from: item.firstCommit,
                to: item.lastCommit,
                authors,
                months,
                totalDays: (0, helpers_1.getDaysBetween)(item.firstCommit, item.lastCommit),
                totalDaysWorked: item.days.size,
                totalAuthors: authors.length,
                isActive: item.lastCommit > dismissedLimit,
                linesInTask: Math.round(item.linesInTask.get()),
            };
            this.totalInfoByName.set(item.taskCode, data);
            return data;
        })
            .sort((dotA, dotB) => dotB.totalDays - dotA.totalDays);
        this.commits.clear();
    }
}
_StatisticsByTaskCodes_instances = new WeakSet(), _StatisticsByTaskCodes_updateCommitByTaskCode = function _StatisticsByTaskCodes_updateCommitByTaskCode(statistic, commit) {
    statistic.commits += 1;
    statistic.lastCommit = commit.milliseconds;
    (0, helpers_1.incrementUniqValues)(statistic.days, commit.timestamp);
    (0, helpers_1.incrementUniqValues)(statistic.tasks, commit.taskNumber);
    statistic.authors.addCommit(commit);
    statistic.months.addCommit(commit);
    statistic.linesInTask.update(commit.added + commit.changes + commit.removed);
}, _StatisticsByTaskCodes_addCommitByTaskCode = function _StatisticsByTaskCodes_addCommitByTaskCode(commit) {
    const linesInTask = new Math_1.WeightedAverage();
    linesInTask.update(commit.added + commit.changes + commit.removed);
    this.commits.set(commit.taskCode, {
        commits: 1,
        taskCode: commit.taskCode,
        firstCommit: commit.milliseconds,
        lastCommit: commit.milliseconds,
        days: (0, helpers_1.createUniqValues)(commit.timestamp),
        tasks: (0, helpers_1.createUniqValues)(commit.taskNumber),
        authors: new byAuthors_1.default(commit),
        months: new byNumbers_1.default(commit),
        linesInTask,
    });
};
exports.default = StatisticsByTaskCodes;
