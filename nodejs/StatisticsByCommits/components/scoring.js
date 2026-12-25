"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const PROPERTIES = [
    { property: 'totalDays', sort: 1 },
    { property: 'totalDaysWithCommits', sort: 1 },
    { property: 'totalDaysWithoutCommits', sort: -1 },
    { property: 'commits', sort: 1 },
    { property: 'totalMoney', sort: 1, isNotStaff: true },
    { property: 'totalMoneyWorked', sort: 1, isNotStaff: true },
    { property: 'totalMoneyLosses', sort: -1, isNotStaff: true },
    { property: 'totalMoneyInWeekend', sort: 1, isNotStaff: true },
    { property: 'totalTasks', sort: 1, isNeedTasks: true },
    { property: 'totalTaskInDay', sort: 1, isNotStaff: true, isNeedTasks: true },
    { property: 'totalTaskInChanges', sort: 1, isNotStaff: true, isNeedTasks: true },
    { property: 'totalTaskInCommits', sort: -1, isNotStaff: true, isNeedTasks: true },
    { property: 'totalTaskInFiles', sort: -1, isNotStaff: true, isNeedTasks: true },
    {
        property: 'speedMaxTasks',
        sort: 1,
        isNotStaff: true,
        isNeedTasks: true,
        formatter: (user, timestamp) => timestamp.tasksByTimestampCounter.max,
    },
    {
        property: 'speedMaxCommits',
        sort: 1,
        isNotStaff: true,
        formatter: (user, timestamp) => timestamp.commitsByTimestampCounter.max,
    },
    {
        property: 'moneyForTask',
        sort: -1,
        isNotStaff: true,
        isNeedTasks: true,
        formatter: (user) => user.totalMoney / user.totalTasks,
    },
    {
        property: 'moneyForCommit',
        sort: -1,
        isNotStaff: true,
        formatter: (user) => user.totalMoney / user.commits,
    },
];
function getValues(config, statisticsByTimestamp) {
    return (user) => {
        const timestamp = statisticsByTimestamp.totalInfoByName[user.author];
        if ((config.isNeedTasks && !user.totalTasks)
            || (config.isNotStaff && user.isStaff))
            return NaN;
        if (config.formatter) {
            return config.formatter(user, timestamp);
        }
        const value = user[config.property]
            || timestamp?.[config.property]
            || 0;
        if (Array.isArray(value))
            return value.length;
        return typeof value === 'number' ? value : 0;
    };
}
class StatisticsByScoring {
    constructor() {
        this.total = {};
        this.totalInfoByName = {};
        this.clear();
    }
    clear() {
        this.total = {};
        this.totalInfoByName = {};
    }
    updateTotalInfo(statisticsByAuthor, statisticsByTimestamp) {
        const list = [...statisticsByAuthor.totalInfo];
        list.forEach((user) => {
            this.totalInfoByName[user.author] = {};
        });
        PROPERTIES.forEach((config) => {
            const getValue = getValues(config, statisticsByTimestamp);
            const values = list
                .map(getValue)
                .filter((value) => !isNaN(value));
            const uniqValues = Array.from(new Set(values));
            const places = uniqValues
                .sort((a, b) => (b - a) * config.sort)
                .map((v, i) => [v, i + 1]);
            const refValuePlace = Object.fromEntries(places);
            list.forEach((user, index) => {
                const userValue = values[index];
                this.totalInfoByName[user.author][config.property] = refValuePlace[userValue];
            });
            this.total[config.property] = uniqValues.length;
        });
    }
}
exports.default = StatisticsByScoring;
