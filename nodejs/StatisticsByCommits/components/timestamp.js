"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _StatisticsByTimestamp_instances, _StatisticsByTimestamp_updateCommitByTimestamp, _StatisticsByTimestamp_getDefaultCommitByTimestamp, _StatisticsByTimestamp_getTotalInfo, _StatisticsByTimestamp_getWeekendPaymentByAuthor;
Object.defineProperty(exports, "__esModule", { value: true });
const ApplicationConfig_1 = __importDefault(require("../../ApplicationConfig"));
const Math_1 = require("../../Math");
const MinMaxCounter_1 = __importDefault(require("../helpers/MinMaxCounter"));
function getEmptyTotalInfo() {
    return {
        allCommitsByTimestamp: [],
        commitsByTimestampCounter: new MinMaxCounter_1.default(),
        changesByTimestampCounter: new MinMaxCounter_1.default(),
        tasksByTimestampCounter: new MinMaxCounter_1.default(),
        workByDay: [],
        weekendPayment: 0,
    };
}
class StatisticsByTimestamp {
    constructor() {
        _StatisticsByTimestamp_instances.add(this);
        this.commits = new Map();
        this.commitsByAuthor = new Map();
        this.totalInfo = getEmptyTotalInfo();
        this.totalInfoByName = {};
        this.clear();
    }
    clear() {
        this.commits.clear();
        this.commitsByAuthor.clear();
        this.totalInfo = getEmptyTotalInfo();
        this.totalInfoByName = {};
    }
    addCommit(commit) {
        const commitByMilliseconds = this.commits.get(commit.timestamp);
        if (commitByMilliseconds) {
            __classPrivateFieldGet(this, _StatisticsByTimestamp_instances, "m", _StatisticsByTimestamp_updateCommitByTimestamp).call(this, commitByMilliseconds, commit);
        }
        else {
            this.commits.set(commit.timestamp, __classPrivateFieldGet(this, _StatisticsByTimestamp_instances, "m", _StatisticsByTimestamp_getDefaultCommitByTimestamp).call(this, commit));
        }
        let commitsByAuthor = this.commitsByAuthor.get(commit.author);
        if (!commitsByAuthor) {
            commitsByAuthor = new Map();
            this.commitsByAuthor.set(commit.author, commitsByAuthor);
        }
        const commitByAuthorMilliseconds = commitsByAuthor.get(commit.timestamp);
        if (commitByAuthorMilliseconds) {
            __classPrivateFieldGet(this, _StatisticsByTimestamp_instances, "m", _StatisticsByTimestamp_updateCommitByTimestamp).call(this, commitByAuthorMilliseconds, commit);
        }
        else {
            commitsByAuthor.set(commit.timestamp, __classPrivateFieldGet(this, _StatisticsByTimestamp_instances, "m", _StatisticsByTimestamp_getDefaultCommitByTimestamp).call(this, commit));
        }
    }
    updateTotalInfo(statisticsByAuthor) {
        this.totalInfo = __classPrivateFieldGet(this, _StatisticsByTimestamp_instances, "m", _StatisticsByTimestamp_getTotalInfo).call(this, this.commits);
        this.totalInfo.weekendPayment = 0;
        for (let author of this.commitsByAuthor.keys()) {
            const statistic = __classPrivateFieldGet(this, _StatisticsByTimestamp_instances, "m", _StatisticsByTimestamp_getTotalInfo).call(this, this.commitsByAuthor.get(author));
            statistic.weekendPayment = __classPrivateFieldGet(this, _StatisticsByTimestamp_instances, "m", _StatisticsByTimestamp_getWeekendPaymentByAuthor).call(this, statistic, statisticsByAuthor.totalInfoByName.get(author));
            this.totalInfoByName[author || ''] = statistic;
            this.totalInfo.weekendPayment += statistic.weekendPayment;
        }
    }
}
_StatisticsByTimestamp_instances = new WeakSet(), _StatisticsByTimestamp_updateCommitByTimestamp = function _StatisticsByTimestamp_updateCommitByTimestamp(statistic, commit) {
    statistic.commits += 1;
    statistic.addedAndChanges += commit.added + commit.changes;
    (0, Math_1.increment)(statistic.tasks, commit.task);
    if (!statistic.tasksByAuthor[commit.author]) {
        statistic.tasksByAuthor[commit.author] = {};
    }
    if (statistic.tasksByAuthor[commit.author][commit.task]) {
        statistic.tasksByAuthor[commit.author][commit.task].push(commit);
    }
    else {
        statistic.tasksByAuthor[commit.author][commit.task] = [commit];
    }
    statistic.messages.push(commit.message);
}, _StatisticsByTimestamp_getDefaultCommitByTimestamp = function _StatisticsByTimestamp_getDefaultCommitByTimestamp(commit) {
    return {
        commits: 1,
        day: commit.day,
        dayInMonth: commit.dayInMonth,
        month: commit.month,
        year: commit.year,
        week: commit.week,
        timestamp: commit.timestamp,
        milliseconds: commit.milliseconds,
        tasks: { [commit.task]: 1 },
        tasksByAuthor: { [commit.author]: { [commit.task]: [commit] } },
        addedAndChanges: commit.added + commit.changes,
        messages: [commit.message],
    };
}, _StatisticsByTimestamp_getTotalInfo = function _StatisticsByTimestamp_getTotalInfo(uniqCommitsByTimestamp) {
    const allCommitsByTimestamp = Array.from(uniqCommitsByTimestamp.values());
    const commitsCounter = new MinMaxCounter_1.default();
    const changesCounter = new MinMaxCounter_1.default();
    const tasksCounter = new MinMaxCounter_1.default();
    const workByDay = (new Array(7)).fill(0);
    allCommitsByTimestamp.forEach((current) => {
        current.tasksInDay = Object.keys(current.tasks).length;
        workByDay[current.day] += 1;
        commitsCounter.update(current.commits, current);
        changesCounter.update(current.addedAndChanges, current);
        tasksCounter.update(current.tasksInDay, current);
    });
    return {
        allCommitsByTimestamp,
        commitsByTimestampCounter: commitsCounter,
        changesByTimestampCounter: changesCounter,
        tasksByTimestampCounter: tasksCounter,
        workByDay,
        weekendPayment: 0,
    };
}, _StatisticsByTimestamp_getWeekendPaymentByAuthor = function _StatisticsByTimestamp_getWeekendPaymentByAuthor(statistic, statisticsByAuthor) {
    if (!statisticsByAuthor || statisticsByAuthor.isStaff)
        return 0;
    const salaryInMonth = ApplicationConfig_1.default.getMiddleSalaryInMonth();
    const salaryInDay = (salaryInMonth / 22) * 2;
    const saturday = statistic.workByDay[5] * salaryInDay;
    const sunday = statistic.workByDay[6] * salaryInDay;
    return saturday + sunday;
};
exports.default = StatisticsByTimestamp;
