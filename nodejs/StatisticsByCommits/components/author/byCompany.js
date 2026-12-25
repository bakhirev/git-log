"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByCompany_instances, _StatisticsByCompany_updateCommit, _StatisticsByCompany_addNewCommit;
Object.defineProperty(exports, "__esModule", { value: true });
class StatisticsByCompany {
    constructor(commit) {
        _StatisticsByCompany_instances.add(this);
        this.commits = new Map();
        this.addCommit(commit);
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
    getTotalInfo() {
        const data = Array.from(this.commits.values());
        this.commits.clear();
        return data;
    }
}
_StatisticsByCompany_instances = new WeakSet(), _StatisticsByCompany_updateCommit = function _StatisticsByCompany_updateCommit(statistic, commit) {
    statistic.to = commit.milliseconds;
}, _StatisticsByCompany_addNewCommit = function _StatisticsByCompany_addNewCommit(commit) {
    this.commits.set(commit.company, {
        title: commit.company,
        from: commit.milliseconds,
        to: commit.milliseconds,
    });
};
exports.default = StatisticsByCompany;
