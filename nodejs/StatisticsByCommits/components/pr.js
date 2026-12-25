"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Math_1 = require("../../Math");
const getClearTaskMessage_1 = require("../helpers/getClearTaskMessage");
function getIndexAfterMerge(milliseconds, dateMerge) {
    return milliseconds.findIndex((millisecond) => millisecond > dateMerge);
}
function getCommitDateBeforePR(milliseconds, dateMerge) {
    const next = getIndexAfterMerge(milliseconds, dateMerge);
    return milliseconds[next - 1] || dateMerge;
}
function getCommitDateAfterPR(milliseconds, dateMerge) {
    const next = getIndexAfterMerge(milliseconds, dateMerge);
    return milliseconds[next] || dateMerge;
}
class StatisticsByPR {
    constructor() {
        this.uniqIndex = 1;
        this.totalInfo = [];
        this.totalInfoByName = new Map();
    }
    clear() {
        this.uniqIndex = 1;
        this.totalInfo = [];
        this.totalInfoByName.clear();
    }
    addCommit(commit) {
        if (!commit.prId)
            return;
        const message = (0, getClearTaskMessage_1.getClearTaskMessage)(commit.message, commit.task, [commit.type], [commit.scope]);
        this.totalInfo.push({
            prId: commit.prId,
            prExternalId: commit.prExternalId,
            branch: commit.branch,
            description: message || commit.branch,
            dateMerge: commit.milliseconds,
            dateMergeFull: commit.date,
            dateCreate: commit.milliseconds,
            dateMergeYear: commit.year,
            daysInReview: 1,
            daysWorkOnTask: 1,
            author: commit.author,
            task: commit.task,
            taskCode: commit.taskCode,
            company: commit.company,
            types: [],
            scope: [],
        });
    }
    updateTotalInfo(statisticsByTasks) {
        this.totalInfo.forEach((item) => {
            this.totalInfoByName.set(item.prId, item);
            const task = statisticsByTasks.totalInfoByName.get(item.task);
            if (!task)
                return;
            item.dateCreate = task.lastCommit < item.dateMerge
                ? task.lastCommit
                : getCommitDateBeforePR(task.milliseconds, item.dateMerge);
            item.daysInReview = (0, Math_1.getDaysFromTo)(item.dateCreate, item.dateMerge, 1);
            task.prIds.push(item.prId);
            item.types = task.types;
            item.scope = task.scope;
            const prevPrId = task.prIds[task.prIds.length - 2];
            if (prevPrId) {
                const prevPr = this.totalInfoByName.get(prevPrId);
                const firstWorkDay = getCommitDateAfterPR(task.milliseconds, prevPr.dateMerge);
                item.daysWorkOnTask = (0, Math_1.getDaysFromTo)(firstWorkDay, item.dateCreate);
            }
            else {
                item.daysWorkOnTask = (0, Math_1.getDaysFromTo)(task.firstCommit, item.dateCreate);
            }
        });
        this.totalInfo.sort((itemA, itemB) => itemB.dateMerge - itemA.dateMerge);
    }
}
exports.default = StatisticsByPR;
