"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByDay_instances, _StatisticsByDay_updateCommit, _StatisticsByDay_addNewCommit;
Object.defineProperty(exports, "__esModule", { value: true });
const helpers_1 = require("../../helpers");
class StatisticsByDay {
    constructor(commit) {
        _StatisticsByDay_instances.add(this);
        this.commits = new Map();
        this.maxCommitsInDay = 0;
        this.addCommit(commit);
    }
    addCommit(commit) {
        const statistic = this.commits.get(commit.dayInMonth);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByDay_instances, "m", _StatisticsByDay_updateCommit).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByDay_instances, "m", _StatisticsByDay_addNewCommit).call(this, commit);
        }
    }
    getTotalInfo() {
        return Array.from(this.commits.values());
    }
}
_StatisticsByDay_instances = new WeakSet(), _StatisticsByDay_updateCommit = function _StatisticsByDay_updateCommit(statistic, commit) {
    statistic.commitsNumber += 1;
    (0, helpers_1.incrementMap)(statistic.commitsNumberByType, commit.type);
    (0, helpers_1.incrementMap)(statistic.commitsNumberByAuthor, commit.author);
    if (statistic.commitsNumber > this.maxCommitsInDay) {
        this.maxCommitsInDay = statistic.commitsNumber;
    }
}, _StatisticsByDay_addNewCommit = function _StatisticsByDay_addNewCommit(commit) {
    this.commits.set(commit.dayInMonth, {
        commitsNumber: 1,
        dayInMonth: commit.dayInMonth,
        timestamp: commit.timestamp,
        commitsNumberByType: (0, helpers_1.createMap)(commit.type),
        commitsNumberByAuthor: (0, helpers_1.createMap)(commit.author),
    });
};
exports.default = StatisticsByDay;
