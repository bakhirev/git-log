"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _StatisticsByScope_instances, _StatisticsByScope_updateCommit, _StatisticsByScope_addNewCommit;
Object.defineProperty(exports, "__esModule", { value: true });
const ApplicationConfig_1 = __importDefault(require("../../../ApplicationConfig"));
const helpers_1 = require("../../helpers");
const byAuthor_1 = __importDefault(require("./byAuthor"));
class StatisticsByScope {
    constructor() {
        _StatisticsByScope_instances.add(this);
        this.list = [];
        this.commits = new Map();
        this.totalInfo = [];
    }
    clear() {
        this.list = [];
        this.commits.clear();
        this.totalInfo = [];
    }
    addCommit(commit) {
        const statistic = this.commits.get(commit.scope);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByScope_instances, "m", _StatisticsByScope_updateCommit).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByScope_instances, "m", _StatisticsByScope_addNewCommit).call(this, commit);
        }
    }
    updateTotalInfo() {
        const middleSalaryInDay = ApplicationConfig_1.default.getMiddleSalaryInDay();
        this.totalInfo = Array.from(this.commits.values())
            .filter((dot) => dot.commits > 5)
            .map((item) => {
            const { totalDays: totalDaysWorkedByAuthor, totalAuthors, commitsByAuthor, tasksByAuthor, } = item.authors.getTotalInfo();
            return {
                scope: item.scope,
                commits: item.commits,
                firstCommit: item.firstCommit,
                lastCommit: item.lastCommit,
                totalDaysWorked: item.days.size,
                totalDaysWorkedByAuthor,
                totalDays: (0, helpers_1.getDaysBetween)(item.firstCommit, item.lastCommit),
                totalTasks: item.tasks.size,
                totalAuthors,
                tasks: Array.from(item.tasks),
                types: Object.fromEntries(item.types.entries()),
                companies: Object.fromEntries(item.companies.entries()),
                commitsByAuthor,
                tasksByAuthor,
                cost: totalDaysWorkedByAuthor * middleSalaryInDay,
            };
        })
            .sort((dotA, dotB) => dotB.commits - dotA.commits);
        this.list = this.totalInfo.map((dot) => dot.scope);
        this.commits.clear();
    }
}
_StatisticsByScope_instances = new WeakSet(), _StatisticsByScope_updateCommit = function _StatisticsByScope_updateCommit(statistic, commit) {
    statistic.commits += 1;
    statistic.lastCommit = commit.milliseconds;
    statistic.days.add(commit.timestamp);
    if (commit.task)
        statistic.tasks.add(commit.task);
    (0, helpers_1.incrementMap)(statistic.types, commit.type);
    (0, helpers_1.incrementMap)(statistic.companies, commit.company);
    statistic.authors.addCommit(commit);
}, _StatisticsByScope_addNewCommit = function _StatisticsByScope_addNewCommit(commit) {
    this.commits.set(commit.scope, {
        scope: commit.scope,
        commits: 1,
        firstCommit: commit.milliseconds,
        lastCommit: commit.milliseconds,
        days: new Set([commit.timestamp]),
        tasks: new Set(commit.task ? [commit.task] : []),
        types: (0, helpers_1.createMap)(commit.type),
        companies: (0, helpers_1.createMap)(commit.company),
        authors: new byAuthor_1.default(commit),
    });
};
exports.default = StatisticsByScope;
