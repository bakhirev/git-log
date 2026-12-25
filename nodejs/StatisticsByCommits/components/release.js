"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByRelease_instances, _StatisticsByRelease_updateDateInRelease, _StatisticsByRelease_updatePRInRelease, _StatisticsByRelease_addReleaseForBB, _StatisticsByRelease_addRelease;
Object.defineProperty(exports, "__esModule", { value: true });
const Commit_1 = require("../../Commit");
const Math_1 = require("../../Math");
class StatisticsByRelease {
    constructor() {
        _StatisticsByRelease_instances.add(this);
        this.release = {};
        this.totalInfo = [];
        this.lastPrList = [];
        this.totalInfoByName = {};
    }
    clear() {
        this.release = {};
        this.totalInfo = [];
        this.lastPrList = [];
    }
    addCommit(commit) {
        if (commit.commitType === Commit_1.COMMIT_TYPE.AUTO_MERGE) {
            if (this.release[commit.branch]) {
                __classPrivateFieldGet(this, _StatisticsByRelease_instances, "m", _StatisticsByRelease_updateDateInRelease).call(this, commit.branch, commit);
            }
            else {
                __classPrivateFieldGet(this, _StatisticsByRelease_instances, "m", _StatisticsByRelease_addReleaseForBB).call(this, commit);
            }
        }
        else if (commit.commitType === Commit_1.COMMIT_TYPE.PR_GITHUB) {
            if (!this.release[commit.toBranch])
                __classPrivateFieldGet(this, _StatisticsByRelease_instances, "m", _StatisticsByRelease_addRelease).call(this, commit.toBranch, commit);
            if (!this.release[commit.toBranch])
                return;
            __classPrivateFieldGet(this, _StatisticsByRelease_instances, "m", _StatisticsByRelease_updateDateInRelease).call(this, commit.toBranch, commit);
            __classPrivateFieldGet(this, _StatisticsByRelease_instances, "m", _StatisticsByRelease_updatePRInRelease).call(this, commit.toBranch, commit);
        }
        else if (commit.commitType === Commit_1.COMMIT_TYPE.PR_BITBUCKET) {
            this.lastPrList.push(commit.prId);
        }
    }
    updateTotalInfo(statisticsByTasks, statisticsByPR) {
        let prev = null;
        this.lastPrList = [];
        this.totalInfo = Object.entries(this.release)
            .sort((a, b) => a[1].dateCreate - b[1].dateCreate)
            .map(([branch, item]) => {
            item.prIds.forEach((prId) => {
                const pr = statisticsByPR.totalInfoByName.get(prId);
                if (!pr)
                    return;
                pr.daysAwaitRelease = (0, Math_1.getDaysFromTo)(pr.dateMerge, item.dateMerge);
                const task = statisticsByTasks.totalInfoByName.get(pr.task);
                if (!task)
                    return;
                task.releaseIds.add(branch);
            });
            item.totalPR = item.prIds.length;
            if (prev) {
                prev.daysAwaitNextRelease = (0, Math_1.getDaysFromTo)(prev.dateMerge, item.dateCreate);
            }
            prev = item;
            return item;
        })
            .reverse();
    }
}
_StatisticsByRelease_instances = new WeakSet(), _StatisticsByRelease_updateDateInRelease = function _StatisticsByRelease_updateDateInRelease(branch, commit) {
    const statistic = this.release[branch];
    statistic.dateMerge = commit.milliseconds;
    statistic.to.month = commit.month;
    statistic.to.dayInMonth = commit.dayInMonth;
    statistic.to.year = commit.year;
    statistic.to.timestamp = commit.timestamp;
    const delayInDays = (0, Math_1.getDaysFromTo)(statistic.dateCreate, statistic.dateMerge);
    statistic.delayInDays = (delayInDays > 1 ? (delayInDays - 1) : 0) || statistic.delayInDays;
}, _StatisticsByRelease_updatePRInRelease = function _StatisticsByRelease_updatePRInRelease(branch, commit) {
    const statistic = this.release[branch];
    statistic.prIds.push(commit.prId);
}, _StatisticsByRelease_addReleaseForBB = function _StatisticsByRelease_addReleaseForBB(commit) {
    if (!commit.branch)
        return;
    const status = __classPrivateFieldGet(this, _StatisticsByRelease_instances, "m", _StatisticsByRelease_addRelease).call(this, commit.branch, commit);
    if (!status)
        return;
    this.release[commit.branch].prIds = this.lastPrList;
    this.lastPrList = [];
}, _StatisticsByRelease_addRelease = function _StatisticsByRelease_addRelease(branch, commit) {
    const index = (branch || '').lastIndexOf('release');
    if (index === -1)
        return false;
    const title = branch
        .substring(index + 7)
        .replace(/([^\w.]*)|(["']*)/gim, '')
        .trim()
        .replace(/([0-9])([a-z])|([a-z])([0-9])/gim, '$1$3-$2$4');
    this.release[branch] = {
        title,
        dateMerge: commit.milliseconds,
        dateCreate: commit.milliseconds,
        from: {
            month: commit.month,
            dayInMonth: commit.dayInMonth,
            year: commit.year,
        },
        to: {
            month: commit.month,
            dayInMonth: commit.dayInMonth,
            year: commit.year,
            timestamp: commit.timestamp,
        },
        delayInDays: 0,
        daysAwaitNextRelease: 0,
        prIds: [],
        totalPR: 0,
    };
    return true;
};
exports.default = StatisticsByRelease;
