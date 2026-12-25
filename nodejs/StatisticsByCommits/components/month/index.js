"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _StatisticsByMonth_instances, _StatisticsByMonth_getKey, _StatisticsByMonth_updateCommit, _StatisticsByMonth_addNewCommit;
Object.defineProperty(exports, "__esModule", { value: true });
const day_1 = __importDefault(require("./day"));
const helpers_1 = require("../../helpers");
class StatisticsByMonth {
    constructor() {
        _StatisticsByMonth_instances.add(this);
        this.commits = new Map();
        this.totalInfo = [];
        this.maxCommitsInDay = 0;
    }
    clear() {
        this.commits.clear();
        this.totalInfo = [];
        this.maxCommitsInDay = 0;
    }
    addCommit(commit) {
        const key = __classPrivateFieldGet(this, _StatisticsByMonth_instances, "m", _StatisticsByMonth_getKey).call(this, commit);
        const statistic = this.commits.get(key);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByMonth_instances, "m", _StatisticsByMonth_updateCommit).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByMonth_instances, "m", _StatisticsByMonth_addNewCommit).call(this, commit, key);
        }
    }
    updateTotalInfo(statisticsByAuthor) {
        this.totalInfo = Array.from(this.commits.values())
            .map((item) => {
            const days = item.days.getTotalInfo();
            const totalTasksNumber = item.tasksNumber.size;
            const totalUsersNumber = Array
                .from(item.usersNumber)
                .filter((name) => !statisticsByAuthor.totalInfoByName.get(name)?.isStaff)
                .length;
            return {
                id: item.id,
                month: item.month,
                year: item.year,
                milliseconds: item.milliseconds,
                date: new Date(item.milliseconds),
                days,
                authors: item.usersNumber,
                totalTasksNumber,
                totalUsersNumber,
            };
        })
            .sort((a, b) => a.milliseconds - b.milliseconds);
        this.commits.clear();
    }
}
_StatisticsByMonth_instances = new WeakSet(), _StatisticsByMonth_getKey = function _StatisticsByMonth_getKey(commit) {
    return `${commit.year}-${commit.month}`;
}, _StatisticsByMonth_updateCommit = function _StatisticsByMonth_updateCommit(statistic, commit) {
    (0, helpers_1.incrementUniqValues)(statistic.usersNumber, commit.author);
    (0, helpers_1.incrementUniqValues)(statistic.tasksNumber, commit.task);
    statistic.days.addCommit(commit);
    if (statistic.days.maxCommitsInDay > this.maxCommitsInDay) {
        this.maxCommitsInDay = statistic.days.maxCommitsInDay;
    }
}, _StatisticsByMonth_addNewCommit = function _StatisticsByMonth_addNewCommit(commit, key) {
    this.commits.set(key, {
        id: key,
        month: commit.month,
        year: commit.year,
        milliseconds: commit.milliseconds,
        date: new Date(commit.milliseconds),
        days: new day_1.default(commit),
        tasksNumber: (0, helpers_1.createUniqValues)(commit.task),
        usersNumber: (0, helpers_1.createUniqValues)(commit.author),
    });
};
exports.default = StatisticsByMonth;
