"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByTaskNumbers_instances, _StatisticsByTaskNumbers_updateCommit, _StatisticsByTaskNumbers_addNewCommit, _StatisticsByTaskNumbers_getWithoutPeaks, _StatisticsByTaskNumbers_getMiddleValues;
Object.defineProperty(exports, "__esModule", { value: true });
const helpers_1 = require("../../helpers");
function getTasksInBacklog(min, max, allTaskNumbers) {
    let tasksInBacklog = 0;
    for (let taskNumber = min; taskNumber < max; taskNumber++) {
        tasksInBacklog += allTaskNumbers.has(taskNumber) ? 1 : 0;
    }
    return tasksInBacklog;
}
function getNotProgrammistBySize(programmist, limit) {
    if (programmist < (limit / 2) || programmist < 3)
        return 0;
    return Math.ceil(programmist / limit);
}
class StatisticsByTaskNumbers {
    constructor(commit) {
        _StatisticsByTaskNumbers_instances.add(this);
        this.commits = new Map();
        this.addCommit(commit);
    }
    addCommit(commit) {
        if (!commit.taskCode || !commit.week)
            return;
        const statistic = this.commits.get(`${commit.year}-${commit.month}`);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByTaskNumbers_instances, "m", _StatisticsByTaskNumbers_updateCommit).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByTaskNumbers_instances, "m", _StatisticsByTaskNumbers_addNewCommit).call(this, commit);
        }
    }
    getTotalInfo(statisticsByAuthor, allTaskNumbers) {
        const months = Array.from(this.commits.values());
        const departmentInfo = [];
        months.forEach((month, i) => {
            if (!i)
                return;
            const prev = months[i - 1];
            month.min = prev.max + 1;
            const newTaskInMonth = month.max - month.min;
            const tasksFixedThisGroup = month.tasks.size;
            const programmistInCommits = Array.from(month.authors.values());
            const programmistInThisGroup = programmistInCommits
                .filter((name) => !statisticsByAuthor.totalInfoByName.get(name)?.isStaff)
                .length;
            if (newTaskInMonth < 10
                || tasksFixedThisGroup < 4
                || programmistInThisGroup < 1)
                return;
            const tasksInBacklog = getTasksInBacklog(month.min, month.max, allTaskNumbers);
            const tasksForThisGroup = tasksInBacklog + tasksFixedThisGroup;
            const tasksPerUser = Math.ceil(tasksForThisGroup / programmistInThisGroup);
            const allProgrammistInDepartment = Math.ceil(newTaskInMonth / tasksPerUser);
            const managers = getNotProgrammistBySize(allProgrammistInDepartment, 5)
                + getNotProgrammistBySize(allProgrammistInDepartment, 4)
                + getNotProgrammistBySize(allProgrammistInDepartment, 7);
            const allUsersInDepartment = allProgrammistInDepartment + managers;
            departmentInfo.push({
                month: month.month,
                year: month.year,
                newTaskInMonth,
                tasksFixedThisGroup,
                tasksInBacklog,
                tasksForThisGroup,
                tasksPerUser,
                programmistInThisGroup,
                allProgrammistInDepartment,
                allUsersInDepartment,
                allMiddleUsersInDepartment: allUsersInDepartment,
            });
        });
        const withoutPeaks = __classPrivateFieldGet(this, _StatisticsByTaskNumbers_instances, "m", _StatisticsByTaskNumbers_getWithoutPeaks).call(this, departmentInfo);
        const middleValues = __classPrivateFieldGet(this, _StatisticsByTaskNumbers_instances, "m", _StatisticsByTaskNumbers_getMiddleValues).call(this, withoutPeaks);
        return departmentInfo.length > 3
            ? middleValues.reverse()
            : [];
    }
}
_StatisticsByTaskNumbers_instances = new WeakSet(), _StatisticsByTaskNumbers_updateCommit = function _StatisticsByTaskNumbers_updateCommit(statistic, commit) {
    if (statistic.max < commit.taskNumber)
        statistic.max = commit.taskNumber;
    (0, helpers_1.incrementUniqValues)(statistic.tasks, commit.taskNumber);
    (0, helpers_1.incrementUniqValues)(statistic.authors, commit.author);
}, _StatisticsByTaskNumbers_addNewCommit = function _StatisticsByTaskNumbers_addNewCommit(commit) {
    this.commits.set(`${commit.year}-${commit.month}`, {
        month: commit.month,
        year: commit.year,
        max: commit.taskNumber,
        tasks: (0, helpers_1.createUniqValues)(commit.taskNumber),
        authors: (0, helpers_1.createUniqValues)(commit.author),
    });
}, _StatisticsByTaskNumbers_getWithoutPeaks = function _StatisticsByTaskNumbers_getWithoutPeaks(list) {
    const withoutPeaks = [];
    for (let i = 0; i < list.length; i++) {
        if (!i)
            continue;
        const item = list[i];
        const prev = list[i - 1];
        if (item.newTaskInMonth > (prev.newTaskInMonth * 4))
            continue;
        withoutPeaks.push(item);
    }
    return withoutPeaks;
}, _StatisticsByTaskNumbers_getMiddleValues = function _StatisticsByTaskNumbers_getMiddleValues(list) {
    list.forEach((info, i) => {
        const prev = list[i - 1];
        if (!prev)
            return;
        const next = list[i + 1];
        if (!next)
            return;
        info.allMiddleUsersInDepartment = Math.floor(((prev.allUsersInDepartment + info.allUsersInDepartment + next.allUsersInDepartment) / 3));
    });
    list.pop();
    return list;
};
exports.default = StatisticsByTaskNumbers;
