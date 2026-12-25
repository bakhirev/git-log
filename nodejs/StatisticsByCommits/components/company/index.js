"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _StatisticsByCompany_instances, _StatisticsByCompany_updateCommit, _StatisticsByCompany_addNewCommit;
Object.defineProperty(exports, "__esModule", { value: true });
const formatter_1 = require("../../../formatter");
const Math_1 = require("../../../Math");
const byAuthor_1 = __importDefault(require("./byAuthor"));
const byTaskCode_1 = __importDefault(require("./byTaskCode"));
const helpers_1 = require("../../helpers");
class StatisticsByCompany {
    constructor() {
        _StatisticsByCompany_instances.add(this);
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
        if (!commit.company)
            return;
        const statistic = this.commits.get(commit.company);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByCompany_instances, "m", _StatisticsByCompany_updateCommit).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByCompany_instances, "m", _StatisticsByCompany_addNewCommit).call(this, commit);
        }
    }
    updateTotalInfo(lastCommit) {
        const dismissedLimit = lastCommit?.milliseconds - 60 * formatter_1.ONE_DAY;
        this.totalInfo = Array.from(this.commits.values())
            .map((item) => {
            const authors = item.authors.getTotalInfo();
            const taskCodes = item.taskCodes.getTotalInfo();
            const data = {
                company: item.company,
                from: item.firstCommit,
                to: item.lastCommit,
                authors,
                taskCodes,
                totalTasks: item.tasks.size,
                totalTaskCodes: taskCodes.length,
                totalDays: (0, helpers_1.getDaysBetween)(item.firstCommit, item.lastCommit),
                totalDaysWorked: item.days.size,
                totalAuthors: authors.length,
                isActive: item.lastCommit > dismissedLimit,
                linesInTask: Math.round(item.linesInTask.get()),
            };
            this.totalInfoByName.set(item.company, data);
            return data;
        })
            .sort((dotA, dotB) => dotB.totalTasks - dotA.totalTasks);
        this.commits.clear();
    }
}
_StatisticsByCompany_instances = new WeakSet(), _StatisticsByCompany_updateCommit = function _StatisticsByCompany_updateCommit(statistic, commit) {
    statistic.lastCommit = commit.milliseconds;
    statistic.days.add(commit.timestamp);
    if (commit.task)
        statistic.tasks.add(commit.task);
    statistic.authors.addCommit(commit);
    statistic.taskCodes.addCommit(commit);
    statistic.linesInTask.update(commit.added + commit.changes + commit.removed);
}, _StatisticsByCompany_addNewCommit = function _StatisticsByCompany_addNewCommit(commit) {
    const linesInTask = new Math_1.WeightedAverage();
    linesInTask.update(commit.added + commit.changes + commit.removed);
    this.commits.set(commit.company, {
        company: commit.company,
        firstCommit: commit.milliseconds,
        lastCommit: commit.milliseconds,
        days: new Set([commit.timestamp]),
        tasks: new Set(commit.task ? [commit.task] : []),
        authors: new byAuthor_1.default(commit),
        taskCodes: new byTaskCode_1.default(commit),
        linesInTask,
    });
};
exports.default = StatisticsByCompany;
