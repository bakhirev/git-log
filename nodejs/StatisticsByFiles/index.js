const applicationConfig = require("../ApplicationConfig");
const FileGripByPaths = require("./components/FileBuilder");
const FileGripByFolder = require("./components/FolderBuilder");
const FileGripByExtension = require("./components/extension");
const FileGripByType = require("./components/type");
const FileGripByRefactor = require("./components/refactor");
class FileGrip {
    constructor() {
        this.files = new FileGripByPaths();
        this.extension = new FileGripByExtension();
        this.type = new FileGripByType();
        this.tree = new FileGripByFolder();
        this.removedTree = new FileGripByFolder();
        this.refactor = new FileGripByRefactor();
    }
    clear() {
        this.files.clear();
        this.extension.clear();
        this.type.clear();
        this.tree.clear();
        this.removedTree.clear();
        this.refactor.clear();
    }
    addCommit(commit) {
        if (!commit?.fileChanges?.length)
            return;
        commit.fileChanges.forEach((fileChange) => {
            this.files.addCommit(fileChange, commit);
        });
    }
    updateTotalInfo() {
        const middleSalaryInDay = applicationConfig.getMiddleSalaryInDay();
        this.files.updateTotalInfo((file) => {
            this.extension.addFile(file);
            this.type.addFile(file);
            if (file.action === 'D') {
                this.removedTree.addFile(file);
            }
            else {
                this.tree.addFile(file);
            }
        }, middleSalaryInDay);
        this.extension.updateTotalInfo();
        this.type.updateTotalInfo();
        this.tree.updateTotalInfo(middleSalaryInDay);
        this.removedTree.updateTotalInfo(middleSalaryInDay);
        this.refactor.updateTotalInfo(this.files.list);
    }
}
const statisticsByFiles = new FileGrip();

module.exports = statisticsByFiles;
