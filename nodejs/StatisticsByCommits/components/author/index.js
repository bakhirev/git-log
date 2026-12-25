"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _StatisticsByAuthor_instances, _StatisticsByAuthor_addNewCommit, _StatisticsByAuthor_updateCommit;
Object.defineProperty(exports, "__esModule", { value: true });
const formatter_1 = require("../../../formatter");
const Math_1 = require("../../../Math");
const ApplicationConfig_1 = __importDefault(require("../../../ApplicationConfig"));
const MinMaxCounter_1 = __importDefault(require("../../helpers/MinMaxCounter"));
const helpers_1 = require("../../helpers");
const helpers_2 = require("./helpers");
const byHour_1 = __importDefault(require("./byHour"));
const byTask_1 = __importDefault(require("./byTask"));
const byCompany_1 = __importDefault(require("./byCompany"));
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
        const dismissedLimit = lastCommit?.milliseconds - 32 * formatter_1.ONE_DAY;
        const middleSalaryInMonth = ApplicationConfig_1.default.getMiddleSalaryInMonth();
        const middleSalaryInDay = ApplicationConfig_1.default.getMiddleSalaryInDay();
        this.totalInfo = Array.from(this.commits.values())
            .map((item) => {
            const totalWeekendsDaysWithCommits = item.weekends.size;
            const totalDaysWithCommits = item.days.size + totalWeekendsDaysWithCommits;
            const totalDays = (0, helpers_1.getDaysBetween)(item.firstCommit, item.lastCommit);
            const totalDaysWithoutCommits = (0, helpers_2.getTotalDaysWithoutCommits)(totalDaysWithCommits, totalDays);
            const isStaff = (0, helpers_2.getIsStaff)(totalDaysWithCommits, totalDaysWithoutCommits, totalDays, item.author);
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
            .sort(helpers_2.sortFunc);
        const [active, dismissed, staff] = (0, helpers_2.getListByType)(this.totalInfo);
        this.employment = { active, dismissed, staff };
        this.list = [...active, ...dismissed, ...staff];
        this.commits.clear();
    }
}
_StatisticsByAuthor_instances = new WeakSet(), _StatisticsByAuthor_addNewCommit = function _StatisticsByAuthor_addNewCommit(commit) {
    const isWeekend = !ApplicationConfig_1.default.config?.workDays?.[commit.day];
    const messageLength = commit.text.length || 0;
    this.commits.set(commit.author, {
        author: commit.author,
        commits: 1,
        firstCommit: commit.milliseconds,
        lastCommit: commit.milliseconds,
        firstCommitTimestamp: commit.timestamp,
        lastCommitTimestamp: commit.timestamp,
        lastCommitTimezone: commit.timezone,
        days: (0, helpers_1.createUniqValues)(isWeekend ? undefined : commit.timestamp),
        weekends: (0, helpers_1.createUniqValues)(isWeekend ? commit.timestamp : undefined),
        tasks: new byTask_1.default(commit),
        types: (0, helpers_1.createMap)(commit.type),
        hour: new byHour_1.default(commit),
        scopes: (0, helpers_1.createUniqValues)(commit.scope),
        emails: (0, helpers_1.createUniqValues)(commit.email),
        device: commit.device,
        company: new byCompany_1.default(commit),
        country: commit.country
            ? [{ title: commit.country, from: commit.milliseconds, fromTimestamp: commit.timestamp, fromTimezone: commit.timezone }]
            : [],
        lastCountry: commit.country,
        maxMessageLength: new MinMaxCounter_1.default(messageLength),
        middleMessageLength: new Math_1.WeightedAverage(messageLength),
    });
}, _StatisticsByAuthor_updateCommit = function _StatisticsByAuthor_updateCommit(statistic, commit) {
    statistic.commits += 1;
    statistic.lastCommit = commit.milliseconds;
    statistic.lastCommitTimestamp = commit.timestamp;
    statistic.lastCommitTimezone = commit.timezone;
    const isWeekend = !ApplicationConfig_1.default.config?.workDays?.[commit.day];
    if (isWeekend) {
        (0, helpers_1.incrementUniqValues)(statistic.weekends, commit.timestamp);
    }
    else {
        (0, helpers_1.incrementUniqValues)(statistic.days, commit.timestamp);
    }
    statistic.tasks.addCommit(commit);
    (0, helpers_1.incrementMap)(statistic.types, commit.type);
    statistic.hour.addCommit(commit);
    (0, helpers_1.incrementUniqValues)(statistic.scopes, commit.scope);
    (0, helpers_1.incrementUniqValues)(statistic.emails, commit.email);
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
exports.default = StatisticsByAuthor;
