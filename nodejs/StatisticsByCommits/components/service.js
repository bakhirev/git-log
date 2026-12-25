"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByService_instances, _StatisticsByService_updateCommitByService, _StatisticsByService_addCommitByService;
Object.defineProperty(exports, "__esModule", { value: true });
const Commit_1 = require("../../Commit");
const IGNORE_TYPE = new Set([
    Commit_1.COMMIT_TYPE.MERGE,
    Commit_1.COMMIT_TYPE.AUTO_MERGE,
    Commit_1.COMMIT_TYPE.PR_GITLAB,
]);
class StatisticsByService {
    constructor() {
        _StatisticsByService_instances.add(this);
        this.commits = new Map();
        this.totalInfo = [];
    }
    clear() {
        this.commits.clear();
        this.lastService = undefined;
        this.totalInfo = [];
    }
    addCommit(commit) {
        if (IGNORE_TYPE.has(commit.commitType))
            return;
        if (this.lastService?.type === commit.commitType) {
            __classPrivateFieldGet(this, _StatisticsByService_instances, "m", _StatisticsByService_updateCommitByService).call(this, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByService_instances, "m", _StatisticsByService_addCommitByService).call(this, commit);
        }
    }
    updateTotalInfo() {
        this.totalInfo = this.totalInfo.filter((service) => (service.from !== service.to && service.commits > 10));
        this.commits.clear();
    }
}
_StatisticsByService_instances = new WeakSet(), _StatisticsByService_updateCommitByService = function _StatisticsByService_updateCommitByService(commit) {
    if (!this.lastService)
        return;
    this.lastService.commits += 1;
    this.lastService.to = commit.timestamp;
}, _StatisticsByService_addCommitByService = function _StatisticsByService_addCommitByService(commit) {
    this.lastService = {
        type: commit.commitType,
        commits: 1,
        from: commit.timestamp,
        to: commit.timestamp,
    };
    this.totalInfo.push(this.lastService);
};
exports.default = StatisticsByService;
