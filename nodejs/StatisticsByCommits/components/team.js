"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const PROPERTIES_FOR_SUMMATION = [
    'commits',
    'totalTaskInDay',
    'totalWeekendsDaysWithCommits',
    'totalDaysWithCommits',
    'totalMoney',
    'totalMoneyLosses',
    'totalMoneyWorked',
    'totalMoneyInWeekend',
];
class StatisticsByTeam {
    constructor() {
        this.totalInfo = {
            commits: 0,
            totalTaskInDay: 0,
            totalWeekendsDaysWithCommits: 0,
            totalDaysWithCommits: 0,
            totalMoney: 0,
            totalMoneyLosses: 0,
            totalMoneyWorked: 0,
            totalMoneyInWeekend: 0,
            commitsByDayAndHour: [],
            commitsByDay: [],
        };
    }
    clear() {
        this.totalInfo = {
            commits: 0,
            totalTaskInDay: 0,
            totalWeekendsDaysWithCommits: 0,
            totalDaysWithCommits: 0,
            totalMoney: 0,
            totalMoneyLosses: 0,
            totalMoneyWorked: 0,
            totalMoneyInWeekend: 0,
            commitsByDayAndHour: [],
            commitsByDay: [],
        };
    }
    updateTotalInfo(statisticsByAuthor) {
        const refPropertySum = Object.fromEntries(PROPERTIES_FOR_SUMMATION.map((property) => [property, 0]));
        const commitsByDayAndHour = (new Array(7)).fill(1).map(() => (new Array(24)).fill(0));
        const commitsByDay = (new Array(7)).fill(0);
        statisticsByAuthor.totalInfo.forEach((author) => {
            PROPERTIES_FOR_SUMMATION.forEach((property) => {
                if (property === 'totalTaskInDay' && (author.isStaff || author.isDismissed)) {
                    return;
                }
                refPropertySum[property] += author[property] || 0;
            });
            author.commitsByDayAndHour.forEach((commits, day) => {
                commits.forEach((commitsByHour, hour) => {
                    commitsByDayAndHour[day][hour] += commitsByHour;
                    commitsByDay[day] += commitsByHour;
                });
            });
        });
        this.totalInfo = {
            commits: refPropertySum.commits,
            totalTaskInDay: refPropertySum.totalTaskInDay,
            totalWeekendsDaysWithCommits: refPropertySum.totalWeekendsDaysWithCommits,
            totalDaysWithCommits: refPropertySum.totalDaysWithCommits,
            totalMoney: refPropertySum.totalMoney,
            totalMoneyLosses: refPropertySum.totalMoneyLosses,
            totalMoneyWorked: refPropertySum.totalMoneyWorked,
            totalMoneyInWeekend: refPropertySum.totalMoneyInWeekend,
            commitsByDayAndHour,
            commitsByDay,
        };
    }
}
exports.default = StatisticsByTeam;
