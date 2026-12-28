var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByAuthor_instances, _StatisticsByAuthor_addNewCommit, _StatisticsByAuthor_updateCommit;
const { ONE_DAY } = require("../../../formatter");
const { WeightedAverage } = require("../../../Math");
const applicationConfig = require("../../../ApplicationConfig");
const MinMaxCounter = require("../../helpers/MinMaxCounter");
const { getDaysBetween, createUniqValues, createMap, incrementUniqValues, incrementMap } = require("../../helpers");
const { getTotalDaysWithoutCommits, getIsStaff, sortFunc, getListByType } = require("./helpers");
const StatisticsByHour = require("./byHour");
const StatisticsByTasks = require("./byTask");
const StatisticsByCompany = require("./byCompany");
class StatisticsByAuthor {
    constructor() {
        _StatisticsByAuthor_instances.add(this);
        this.list = [];
        this.employment = {};
        this.commits = new Map();
        this.totalInfo = [];
        this.totalInfoByName = new Map();
    }
    clear() {
        this.list = [];
        this.commits.clear();
        this.totalInfo = [];
        this.totalInfoByName.clear();
    }
    addCommit(commit) {
        const statistic = this.commits.get(commit.author);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByAuthor_instances, "m", _StatisticsByAuthor_updateCommit).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByAuthor_instances, "m", _StatisticsByAuthor_addNewCommit).call(this, commit);
        }
    }
    updateTotalInfo(lastCommit) {
        const dismissedLimit = lastCommit?.milliseconds - 32 * ONE_DAY;
        const middleSalaryInMonth = applicationConfig.getMiddleSalaryInMonth();
        const middleSalaryInDay = applicationConfig.getMiddleSalaryInDay();
        this.totalInfo = Array.from(this.commits.values())
            .map((item) => {
            const totalWeekendsDaysWithCommits = item.weekends.size;
            const totalDaysWithCommits = item.days.size + totalWeekendsDaysWithCommits;
            const totalDays = getDaysBetween(item.firstCommit, item.lastCommit);
            const totalDaysWithoutCommits = getTotalDaysWithoutCommits(totalDaysWithCommits, totalDays);
            const isStaff = getIsStaff(totalDaysWithCommits, totalDaysWithoutCommits, totalDays, item.author);
            const isDismissed = item.lastCommit < dismissedLimit;
            const companies = item.company.getTotalInfo();
            const lastCompany = companies[companies?.length - 1]?.title || '';
            let totalMoneyInWeekend = totalWeekendsDaysWithCommits * middleSalaryInDay * 2;
            let totalMoney = Math.ceil(totalDays / 30) * middleSalaryInMonth + totalMoneyInWeekend;
            let totalMoneyWorked = totalDaysWithCommits * middleSalaryInDay;
            let totalMoneyLosses = totalDaysWithoutCommits * middleSalaryInDay;
            if (isStaff) {
                totalMoneyInWeekend = 0;
                totalMoney = 0;
                totalMoneyWorked = 0;
                totalMoneyLosses = 0;
            }
            const [commitsByDayAndHour, commitsByHour,] = item.hour.getTotalInfo();
            const { totalTasks, totalTaskInDay, totalTaskInChanges, totalTaskInCommits, totalTaskInFiles, } = item.tasks.getTotalInfo(totalDaysWithCommits);
            const data = {
                author: item.author,
                commits: item.commits,
                commitsByDayAndHour,
                commitsByHour,
                firstCommit: item.firstCommit,
                firstCommitTimestamp: item.firstCommitTimestamp,
                lastCommit: item.lastCommit,
                lastCommitTimestamp: item.lastCommitTimestamp,
                lastCommitTimezone: item.lastCommitTimezone,
                lastCompany,
                lastCountry: item.lastCountry,
                totalDays,
                totalDaysWithCommits,
                totalWeekendsDaysWithCommits: item.weekends.size,
                totalDaysWithoutCommits,
                emails: Array.from(item.emails),
                device: item.device,
                countries: item.country,
                companies,
                totalScopes: item.scopes.size,
                totalTasks,
                totalTaskInDay,
                totalTaskInChanges,
                totalTaskInCommits,
                totalTaskInFiles,
                types: Object.fromEntries(item.types.entries()),
                isStaff,
                isDismissed,
                totalMoney,
                totalMoneyWorked,
                totalMoneyLosses,
                totalMoneyInWeekend,
                middleMessageLength: item.middleMessageLength.get(),
                maxMessageLength: item.maxMessageLength.max,
            };
            this.totalInfoByName.set(item.author, data);
            return data;
        })
            .sort(sortFunc);
        const [active, dismissed, staff] = getListByType(this.totalInfo);
        this.employment = { active, dismissed, staff };
        this.list = [...active, ...dismissed, ...staff];
        this.commits.clear();
    }
}
_StatisticsByAuthor_instances = new WeakSet(), _StatisticsByAuthor_addNewCommit = function _StatisticsByAuthor_addNewCommit(commit) {
    const isWeekend = !applicationConfig.config?.workDays?.[commit.day];
    const messageLength = commit.text.length || 0;
    this.commits.set(commit.author, {
        author: commit.author,
        commits: 1,
        firstCommit: commit.milliseconds,
        lastCommit: commit.milliseconds,
        firstCommitTimestamp: commit.timestamp,
        lastCommitTimestamp: commit.timestamp,
        lastCommitTimezone: commit.timezone,
        days: createUniqValues(isWeekend ? undefined : commit.timestamp),
        weekends: createUniqValues(isWeekend ? commit.timestamp : undefined),
        tasks: new StatisticsByTasks(commit),
        types: createMap(commit.type),
        hour: new StatisticsByHour(commit),
        scopes: createUniqValues(commit.scope),
        emails: createUniqValues(commit.email),
        device: commit.device,
        company: new StatisticsByCompany(commit),
        country: commit.country
            ? [{ title: commit.country, from: commit.milliseconds, fromTimestamp: commit.timestamp, fromTimezone: commit.timezone }]
            : [],
        lastCountry: commit.country,
        maxMessageLength: new MinMaxCounter(messageLength),
        middleMessageLength: new WeightedAverage(messageLength),
    });
}, _StatisticsByAuthor_updateCommit = function _StatisticsByAuthor_updateCommit(statistic, commit) {
    statistic.commits += 1;
    statistic.lastCommit = commit.milliseconds;
    statistic.lastCommitTimestamp = commit.timestamp;
    statistic.lastCommitTimezone = commit.timezone;
    const isWeekend = !applicationConfig.config?.workDays?.[commit.day];
    if (isWeekend) {
        incrementUniqValues(statistic.weekends, commit.timestamp);
    }
    else {
        incrementUniqValues(statistic.days, commit.timestamp);
    }
    statistic.tasks.addCommit(commit);
    incrementMap(statistic.types, commit.type);
    statistic.hour.addCommit(commit);
    incrementUniqValues(statistic.scopes, commit.scope);
    incrementUniqValues(statistic.emails, commit.email);
    statistic.device = commit.device || statistic.device;
    statistic.company.addCommit(commit);
    if (commit.country && statistic.lastCountry !== commit.country) {
        statistic.country.push({ title: commit.country, from: commit.milliseconds, fromTimestamp: commit.timestamp, fromTimezone: commit.timezone });
        statistic.lastCountry = commit.country;
    }
    const messageLength = commit.text.length || 0;
    statistic.maxMessageLength.update(messageLength);
    statistic.middleMessageLength.update(messageLength);
};

module.exports = StatisticsByAuthor;
