"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class StatisticsByWeekCommon {
    constructor(commit) {
        this.statistic = {
            commits: commit.commitType ? 0 : 1,
            tasks: !commit.commitType && commit.task ? new Set([commit.task]) : new Set(),
            timestamp: !commit.commitType && commit.timestamp ? new Set([commit.timestamp]) : new Set(),
            types: !commit.commitType && commit.type ? new Map([[commit.type, 1]]) : new Map(),
            totalPR: commit.prId ? new Set([commit.prId]) : new Set(),
            added: commit.added || 0,
            changes: commit.changes || 0,
            removed: commit.removed || 0,
        };
    }
    update(commit) {
        const statistic = this.statistic;
        if (commit.commitType) {
            if (commit.prId)
                statistic.totalPR.add(commit.prId);
            return;
        }
        statistic.commits += 1;
        if (commit.task)
            statistic.tasks.add(commit.task);
        if (commit.timestamp)
            statistic.timestamp.add(commit.timestamp);
        if (commit.type) {
            statistic.types.set(commit.type, (statistic.types.get(commit.type) || 0) + 1);
        }
        statistic.added += commit.added || 0;
        statistic.changes += commit.changes || 0;
        statistic.removed += commit.removed || 0;
    }
    getTotalInfo(workDaysNumber) {
        const statistic = this.statistic;
        const totalDays = statistic.timestamp.size;
        const totalDaysWithoutCommits = workDaysNumber - totalDays;
        return {
            commits: statistic.commits,
            totalTasks: statistic.tasks.size,
            totalDays: totalDays,
            totalDaysWithoutCommits: totalDaysWithoutCommits < 0 ? 0 : totalDaysWithoutCommits,
            totalPR: statistic.totalPR.size,
            types: Object.fromEntries(statistic.types),
            added: statistic.added,
            changes: statistic.changes,
            removed: statistic.removed,
            totalChanges: statistic.added + statistic.changes + statistic.removed,
        };
    }
}
exports.default = StatisticsByWeekCommon;
