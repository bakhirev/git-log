const StatisticsByAuthor = require("./components/author");
const StatisticsByTeam = require("./components/team");
const StatisticsByScope = require("./components/scope/index");
const StatisticsByType = require("./components/type");
const StatisticsByTimestamp = require("./components/timestamp");
const StatisticsByMonth = require("./components/month/index");
const StatisticsByWeek = require("./components/weeks");
const MinMaxCounter = require("./helpers/MinMaxCounter");
const StatisticsByBeautifulTaskNumbers = require("./components/beautifulTaskNumbers");
const StatisticsByPR = require("./components/pr");
const StatisticsByTasks = require("./components/tasks");
const StatisticsByRelease = require("./components/release");
const StatisticsByScoring = require("./components/scoring");
const StatisticsByTaskCodes = require("./components/taskCodes");
const StatisticsByTaskNumbersDate = require("./components/taskNumbersDate");
const StatisticsByCompany = require("./components/company");
const StatisticsByCountry = require("./components/country");
const StatisticsByAbsence = require("./components/absence");
const StatisticsByServer = require("./components/server");
const StatisticsByService = require("./components/service");
const StatisticsByEmail = require("./components/email");
const StatisticsByQuality = require("./components/quality");
class StatisticsByCommits {
    constructor() {
        this.firstLastCommit = new MinMaxCounter();
        this.author = new StatisticsByAuthor();
        this.company = new StatisticsByCompany();
        this.country = new StatisticsByCountry();
        this.team = new StatisticsByTeam();
        this.scope = new StatisticsByScope();
        this.type = new StatisticsByType();
        this.timestamp = new StatisticsByTimestamp(); // deprecated
        this.month = new StatisticsByMonth();
        this.week = new StatisticsByWeek();
        this.beautifulTaskNumbers = new StatisticsByBeautifulTaskNumbers();
        this.pr = new StatisticsByPR();
        this.tasks = new StatisticsByTasks();
        this.release = new StatisticsByRelease();
        this.scoring = new StatisticsByScoring();
        this.taskCodes = new StatisticsByTaskCodes();
        this.taskNumbersDate = new StatisticsByTaskNumbersDate();
        this.absence = new StatisticsByAbsence();
        this.server = new StatisticsByServer();
        this.service = new StatisticsByService();
        this.email = new StatisticsByEmail();
        this.quality = new StatisticsByQuality();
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
        this.quality.clear();
    }
    addCommit(commit, totalCommits) {
        this.server.addCommit(commit);
        this.quality.addCommit(commit);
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
        this.quality.updateTotalInfo();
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
        if (method === 'quality') {
            this.quality.addCommit(commit);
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

module.exports = statisticsByCommits;
