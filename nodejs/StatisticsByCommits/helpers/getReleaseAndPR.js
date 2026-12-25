"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = getReleaseAndPR;
function getReleaseAndPR(task, statisticsByCommits, dateMerge) {
    if (!task)
        return [];
    const prByName = statisticsByCommits.pr.totalInfoByName;
    const releaseByName = statisticsByCommits.release.release;
    const releaseAndPR = [];
    task.releaseIds.forEach((releaseId) => {
        const release = releaseByName[releaseId];
        if (dateMerge && dateMerge > release.dateMerge)
            return;
        task.prIds.forEach((prId) => {
            if (!release.prIds.includes(prId))
                return;
            const pr = prByName.get(prId);
            if (dateMerge && dateMerge > pr.dateMerge)
                return;
            releaseAndPR.push({
                releaseTitle: release.title,
                releaseDateMerge: release.dateMerge,
                prId,
                prExternalId: pr.prExternalId,
                prDateMerge: pr.dateMergeFull,
            });
        });
    });
    return releaseAndPR.reverse();
}
