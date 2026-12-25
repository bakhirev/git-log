"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByType_instances, _StatisticsByType_updateCommitByType, _StatisticsByType_addCommitByType;
Object.defineProperty(exports, "__esModule", { value: true });
const Math_1 = require("../../Math");
class StatisticsByType {
    constructor() {
        _StatisticsByType_instances.add(this);
        this.list = [];
        this.commits = {};
        this.totalInfo = [];
    }
    clear() {
        this.list = [];
        this.commits = {};
        this.totalInfo = [];
    }
    addCommit(commit) {
        if (this.commits.hasOwnProperty(commit.type)) {
            __classPrivateFieldGet(this, _StatisticsByType_instances, "m", _StatisticsByType_updateCommitByType).call(this, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByType_instances, "m", _StatisticsByType_addCommitByType).call(this, commit);
        }
    }
    updateTotalInfo() {
        this.totalInfo = Object.values(this.commits)
            .filter((dot) => dot?.type)
            .map((dot) => ({
            ...dot,
            tasks: dot.tasks.size,
            days: dot.days.size,
            daysByAuthorsTotal: Object.values(dot.daysByAuthors)
                .reduce((t, v) => (t + Object.keys(v).length), 0),
        }))
            .sort((dotA, dotB) => dotB.days - dotA.days);
        this.list = this.totalInfo.map((dot) => dot.type);
    }
}
_StatisticsByType_instances = new WeakSet(), _StatisticsByType_updateCommitByType = function _StatisticsByType_updateCommitByType(commit) {
    const statistic = this.commits[commit.type];
    statistic.commits += 1;
    statistic.days.set(commit.timestamp, true);
    statistic.tasks.set(commit.task, true);
    (0, Math_1.increment)(statistic.commitsByAuthors, commit.author);
    if (!statistic.daysByAuthors[commit.author])
        statistic.daysByAuthors[commit.author] = {};
    (0, Math_1.increment)(statistic.daysByAuthors[commit.author], commit.timestamp);
}, _StatisticsByType_addCommitByType = function _StatisticsByType_addCommitByType(commit) {
    this.commits[commit.type] = {
        type: commit.type,
        commits: 1,
        days: new Map([[commit.timestamp, true]]),
        tasks: new Map([[commit.task, true]]),
        commitsByAuthors: (0, Math_1.createIncrement)(commit.author, true),
        daysByAuthors: {
            [commit.author]: (0, Math_1.createIncrement)(commit.timestamp, true),
        },
    };
};
exports.default = StatisticsByType;
