"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByAbsence_instances, _StatisticsByAbsence_update, _StatisticsByAbsence_getTimes, _StatisticsByAbsence_add;
Object.defineProperty(exports, "__esModule", { value: true });
const formatter_1 = require("../../formatter");
class StatisticsByAbsence {
    constructor() {
        _StatisticsByAbsence_instances.add(this);
        this.lastCommitDate = new Map();
        this.totalInfo = [];
        this.totalInfoByName = new Map();
    }
    clear() {
        this.lastCommitDate.clear();
        this.totalInfo = [];
    }
    addCommit(commit) {
        const from = this.lastCommitDate.get(commit.author);
        if (from) {
            __classPrivateFieldGet(this, _StatisticsByAbsence_instances, "m", _StatisticsByAbsence_update).call(this, from, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByAbsence_instances, "m", _StatisticsByAbsence_add).call(this, commit);
        }
    }
    updateTotalInfo(statisticsByAuthor) {
        this.totalInfo = this.totalInfo
            .filter((absence) => !statisticsByAuthor.totalInfoByName.get(absence.author)?.isStaff)
            .sort((a, b) => b.to.milliseconds - a.to.milliseconds);
        this.totalInfo.forEach((absence) => {
            const statistic = this.totalInfoByName.get(absence.author) || [];
            statistic.push(absence);
            this.totalInfoByName.set(absence.author, statistic);
        });
        this.lastCommitDate.clear();
    }
}
_StatisticsByAbsence_instances = new WeakSet(), _StatisticsByAbsence_update = function _StatisticsByAbsence_update(from, commit) {
    const to = commit.milliseconds;
    let duration = ((to - from.milliseconds) / formatter_1.ONE_DAY) - 2;
    if (commit.month === 0 && commit.dayInMonth <= 11)
        duration -= 10;
    if (commit.month === 5 && commit.dayInMonth <= 11)
        duration -= 4;
    __classPrivateFieldGet(this, _StatisticsByAbsence_instances, "m", _StatisticsByAbsence_add).call(this, commit);
    if (!duration || duration <= 7)
        return;
    const fromDate = new Date(from.milliseconds + formatter_1.ONE_DAY);
    const toDate = new Date(to - formatter_1.ONE_DAY);
    this.totalInfo.push({
        author: commit.author,
        duration: Math.round(duration),
        from: __classPrivateFieldGet(this, _StatisticsByAbsence_instances, "m", _StatisticsByAbsence_getTimes).call(this, fromDate, from.timestamp),
        to: __classPrivateFieldGet(this, _StatisticsByAbsence_instances, "m", _StatisticsByAbsence_getTimes).call(this, toDate, commit.timestamp),
    });
}, _StatisticsByAbsence_getTimes = function _StatisticsByAbsence_getTimes(date, timestamp) {
    return {
        // для календаря отпусков (фактический)
        milliseconds: date.getTime(),
        year: date.getUTCFullYear(),
        month: date.getMonth(),
        day: date.getDate(),
        // для календаря событий (первый. раб. день)
        timestamp,
    };
}, _StatisticsByAbsence_add = function _StatisticsByAbsence_add(commit) {
    this.lastCommitDate.set(commit.author, {
        milliseconds: commit.milliseconds,
        timestamp: commit.timestamp,
    });
};
exports.default = StatisticsByAbsence;
