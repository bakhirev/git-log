"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const author_1 = __importDefault(require("./components/author"));
const team_1 = __importDefault(require("./components/team"));
const index_1 = __importDefault(require("./components/scope/index"));
const type_1 = __importDefault(require("./components/type"));
const timestamp_1 = __importDefault(require("./components/timestamp"));
const index_2 = __importDefault(require("./components/month/index"));
const weeks_1 = __importDefault(require("./components/weeks"));
const MinMaxCounter_1 = __importDefault(require("./helpers/MinMaxCounter"));
const beautifulTaskNumbers_1 = __importDefault(require("./components/beautifulTaskNumbers"));
const pr_1 = __importDefault(require("./components/pr"));
const tasks_1 = __importDefault(require("./components/tasks"));
const release_1 = __importDefault(require("./components/release"));
const scoring_1 = __importDefault(require("./components/scoring"));
const taskCodes_1 = __importDefault(require("./components/taskCodes"));
const taskNumbersDate_1 = __importDefault(require("./components/taskNumbersDate"));
const company_1 = __importDefault(require("./components/company"));
const country_1 = __importDefault(require("./components/country"));
const absence_1 = __importDefault(require("./components/absence"));
const server_1 = __importDefault(require("./components/server"));
const service_1 = __importDefault(require("./components/service"));
const email_1 = __importDefault(require("./components/email"));
class StatisticsByCommits {
    constructor() {
        this.firstLastCommit = new MinMaxCounter_1.default();
        this.author = new author_1.default();
        this.company = new company_1.default();
        this.country = new country_1.default();
        this.team = new team_1.default();
        this.scope = new index_1.default();
        this.type = new type_1.default();
        this.timestamp = new timestamp_1.default(); // deprecated
        this.month = new index_2.default();
        this.week = new weeks_1.default();
        this.beautifulTaskNumbers = new beautifulTaskNumbers_1.default();
        this.pr = new pr_1.default();
        this.tasks = new tasks_1.default();
        this.release = new release_1.default();
        this.scoring = new scoring_1.default();
        this.taskCodes = new taskCodes_1.default();
        this.taskNumbersDate = new taskNumbersDate_1.default();
        this.absence = new absence_1.default();
        this.server = new server_1.default();
        this.service = new service_1.default();
        this.email = new email_1.default();
    }
    clear() {
        this.firstLastCommit.clear();
        this.author.clear();
        this.company.clear();
        this.country.clear();
        this.team.clear();
        this.scope.clear();
        this.type.clear();
        this.timestamp.clear();
        this.month.clear();
        this.week.clear();
        this.beautifulTaskNumbers.clear();
        this.pr.clear();
        this.tasks.clear();
        this.release.clear();
        this.scoring.clear();
        this.taskCodes.clear();
        this.taskNumbersDate.clear();
        this.absence.clear();
        this.server.clear();
        this.service.clear();
        this.email.clear();
    }
    addCommit(commit, totalCommits) {
        this.server.addCommit(commit);
        if (commit.author === 'GitHub')
            return;
        this.pr.addCommit(commit);
        this.release.addCommit(commit);
        this.week.addCommit(commit); // @ts-ignore
        if (!commit.commitType) {
            this.firstLastCommit.update(commit.milliseconds, commit);
            this.author.addCommit(commit, totalCommits);
            this.company.addCommit(commit);
            this.scope.addCommit(commit);
            this.type.addCommit(commit);
            this.timestamp.addCommit(commit);
            this.month.addCommit(commit);
            this.beautifulTaskNumbers.addCommit(commit);
            this.tasks.addCommit(commit);
            this.taskCodes.addCommit(commit);
            this.taskNumbersDate.addCommit(commit);
            this.absence.addCommit(commit);
            this.email.addCommit(commit);
        }
        else {
            this.service.addCommit(commit);
        }
    }
    updateTotalInfo() {
        this.author.updateTotalInfo(this.firstLastCommit.maxData);
        this.team.updateTotalInfo(this.author);
        this.scope.updateTotalInfo();
        this.type.updateTotalInfo();
        this.timestamp.updateTotalInfo(this.author);
        this.month.updateTotalInfo(this.author);
        this.week.updateTotalInfo(this.author);
        this.tasks.updateTotalInfo();
        this.taskNumbersDate.updateTotalInfo(this.tasks);
        this.pr.updateTotalInfo(this.tasks);
        this.release.updateTotalInfo(this.tasks, this.pr);
        this.tasks.updateTotalInfo2();
        this.scoring.updateTotalInfo(this.author, this.timestamp);
        this.company.updateTotalInfo(this.firstLastCommit.maxData);
        this.country.updateTotalInfo(this.author);
        this.taskCodes.updateTotalInfo(this.author, this.firstLastCommit.maxData);
        this.absence.updateTotalInfo(this.author);
        this.server.updateTotalInfo();
        this.service.updateTotalInfo();
        this.email.updateTotalInfo(this.author);
    }
    preloadCommit(method, commit, totalCommits) {
        if (method === 'server') {
            this.server.addCommit(commit);
            return;
        }
        if (commit.author === 'GitHub')
            return;
        // @ts-ignore
        if (commit.commitType)
            return;
        // @ts-ignore
        this?.[method]?.addCommit?.(commit, totalCommits);
    }
    preloadTotalInfo(method) {
        if (method === 'author') {
            this.author.updateTotalInfo(this.firstLastCommit.maxData);
        }
        else if (method === 'taskNumbersDate' || method === 'pr') {
            this?.[method]?.updateTotalInfo?.(this.tasks);
        }
        else if (method === 'taskCodes') {
            this.taskCodes.updateTotalInfo(this.author, this.firstLastCommit.maxData);
        }
        else {
            // @ts-ignore
            this?.[method]?.updateTotalInfo?.(this.author);
        }
    }
}
const statisticsByCommits = new StatisticsByCommits();
exports.default = statisticsByCommits;
