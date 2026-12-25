"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class StatisticsByHour {
    constructor(commit) {
        this.commitsByDayAndHour = [];
        this.commitsByHour = [];
        this.commitsByDayAndHour = (new Array(7)).fill(1).map(() => (new Array(24)).fill(0));
        this.commitsByHour = new Array(24).fill(0);
        this.addCommit(commit);
    }
    addCommit(commit) {
        this.commitsByDayAndHour[commit.day][commit.hours] += 1;
        this.commitsByHour[commit.hours] += 1;
    }
    getTotalInfo() {
        return [
            this.commitsByDayAndHour,
            this.commitsByHour,
        ];
    }
}
exports.default = StatisticsByHour;
