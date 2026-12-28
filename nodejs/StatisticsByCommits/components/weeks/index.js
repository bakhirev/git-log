var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByWeek_instances, _StatisticsByWeek_updateCommit, _StatisticsByWeek_addNewCommit;
const applicationConfig = require("../../../ApplicationConfig");
const StatisticsByWeekCommon = require("./common");
class StatisticsByWeek {
    constructor() {
        _StatisticsByWeek_instances.add(this);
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
        const statistic = this.commits.get(commit.week);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByWeek_instances, "m", _StatisticsByWeek_updateCommit).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByWeek_instances, "m", _StatisticsByWeek_addNewCommit).call(this, commit);
        }
    }
    updateTotalInfo() {
        const workDaysNumber = applicationConfig.config?.workDays?.filter?.((v) => v)?.length || 5;
        this.totalInfo = Array.from(this.commits.values())
            .map((statistic, weekIndex) => {
            const common = statistic.common.getTotalInfo(workDaysNumber);
            let totalDaysWithoutCommits = 0;
            const tasksByAuthor = {};
            const totalDaysWithoutCommitsByAuthor = {};
            const authorsArray = Array.from(statistic.authors).map(([key, value]) => {
                const totalInfo = value.getTotalInfo(workDaysNumber);
                tasksByAuthor[key] = totalInfo.totalTasks;
                totalDaysWithoutCommits += totalInfo.totalDaysWithoutCommits;
                totalDaysWithoutCommitsByAuthor[key] = totalInfo.totalDaysWithoutCommits;
                return [key, totalInfo];
            });
            const item = {
                week: statistic.week,
                weekIndex,
                ...common,
                authors: Object.fromEntries(authorsArray),
                tasksByAuthor,
                totalDaysWithoutCommits,
                totalDaysWithoutCommitsByAuthor,
                totalAuthors: authorsArray.length,
            };
            this.totalInfoByName.set(item.week, item);
            return item;
        }).reverse();
        this.commits.clear();
    }
}
_StatisticsByWeek_instances = new WeakSet(), _StatisticsByWeek_updateCommit = function _StatisticsByWeek_updateCommit(statistic, commit) {
    statistic.common.update(commit);
    if (!commit.author)
        return;
    const byAuthor = statistic.authors.get(commit.author);
    if (byAuthor) {
        byAuthor.update(commit);
    }
    else {
        statistic.authors.set(commit.author, new StatisticsByWeekCommon(commit));
    }
}, _StatisticsByWeek_addNewCommit = function _StatisticsByWeek_addNewCommit(commit) {
    this.commits.set(commit.week, {
        week: commit.week,
        common: new StatisticsByWeekCommon(commit),
        authors: commit.author ? new Map([[commit.author, new StatisticsByWeekCommon(commit)]]) : new Map(),
    });
};

module.exports = StatisticsByWeek;
