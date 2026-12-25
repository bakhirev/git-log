"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTotalDaysWithoutCommits = getTotalDaysWithoutCommits;
exports.getIsStaff = getIsStaff;
exports.getListByType = getListByType;
exports.sortFunc = sortFunc;
const WORK_DAYS_IN_YEAR = 247; // рабочии дни
const HOLIDAYS = 365 - WORK_DAYS_IN_YEAR; // праздники + выходные + отпуск
const WORKED_BY_DAYS = HOLIDAYS / WORK_DAYS_IN_YEAR;
function getTotalDaysWithoutCommits(totalDaysWithCommits, totalDaysInProject) {
    const totalDaysWorkedAwait = Math.floor(totalDaysInProject * WORKED_BY_DAYS);
    const totalDaysWithoutCommits = totalDaysWorkedAwait - totalDaysWithCommits + 1;
    return totalDaysWithoutCommits > 0 ? totalDaysWithoutCommits : 0;
}
function getIsStaff(totalDaysWithCommits, totalDaysWithoutCommits, totalDays, name) {
    const percentWork = totalDaysWithCommits * 100 / (totalDaysWithCommits + totalDaysWithoutCommits);
    const isBot = (/[^a-z]bot[^a-z]/gim).test(name);
    return totalDays < 20 || percentWork < 15 || totalDaysWithCommits < 10 || isBot;
}
function getListByType(list) {
    const types = [[], [], []];
    list.forEach((item) => {
        if (item.isStaff)
            types[2].push(item.author);
        else if (item.isDismissed)
            types[1].push(item.author);
        else
            types[0].push(item.author);
    });
    return types;
}
function sortFunc(dotA, dotB) {
    const typeA = (dotA.isStaff ? 10 : 0) + (dotA.isDismissed ? 5 : 0);
    const typeB = (dotB.isStaff ? 10 : 0) + (dotB.isDismissed ? 5 : 0);
    const type = typeA - typeB;
    if (type)
        return type;
    let value = dotB.totalTasks - dotA.totalTasks;
    if (value)
        return value;
    value = dotB.commits - dotA.commits;
    if (value)
        return value;
    return dotB.lastCommit - dotA.lastCommit;
}
