"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByEmail_instances, _StatisticsByEmail_updateCommitByEmail, _StatisticsByEmail_addCommitByEmail;
Object.defineProperty(exports, "__esModule", { value: true });
class StatisticsByEmail {
    constructor() {
        _StatisticsByEmail_instances.add(this);
        this.commits = new Map();
        this.totalInfo = [];
        this.totalInfoByName = new Map();
        this.clear();
    }
    clear() {
        this.commits.clear();
        this.totalInfo = [];
        this.totalInfoByName.clear();
    }
    addCommit(commit) {
        const statistic = this.commits.get(commit.email);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByEmail_instances, "m", _StatisticsByEmail_updateCommitByEmail).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByEmail_instances, "m", _StatisticsByEmail_addCommitByEmail).call(this, commit);
        }
    }
    updateTotalInfo(statisticsByAuthor) {
        const indexByAuthor = Object.fromEntries(statisticsByAuthor.list.map((name, index) => ([name, index])));
        this.totalInfo = Array.from(this.commits.values())
            .sort((a, b) => {
            const order = indexByAuthor[a.author] - indexByAuthor[b.author];
            if (order)
                return order;
            return a.type - b.type;
        });
        this.totalInfoByName = this.commits;
        this.commits = new Map();
    }
}
_StatisticsByEmail_instances = new WeakSet(), _StatisticsByEmail_updateCommitByEmail = function _StatisticsByEmail_updateCommitByEmail(statistic, commit) {
    statistic.to = commit.milliseconds;
}, _StatisticsByEmail_addCommitByEmail = function _StatisticsByEmail_addCommitByEmail(commit) {
    this.commits.set(commit.email, {
        author: commit.author,
        email: commit.email,
        from: commit.milliseconds,
        to: commit.milliseconds,
        company: commit.company,
        type: commit.emailType,
    });
};
exports.default = StatisticsByEmail;
