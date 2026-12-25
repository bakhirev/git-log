"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ApplicationConfig_1 = __importDefault(require("../ApplicationConfig"));
const FileBuilder_1 = __importDefault(require("./components/FileBuilder"));
const FolderBuilder_1 = __importDefault(require("./components/FolderBuilder"));
const extension_1 = __importDefault(require("./components/extension"));
const type_1 = __importDefault(require("./components/type"));
const refactor_1 = __importDefault(require("./components/refactor"));
class FileGrip {
    constructor() {
        this.files = new FileBuilder_1.default();
        this.extension = new extension_1.default();
        this.type = new type_1.default();
        this.tree = new FolderBuilder_1.default();
        this.removedTree = new FolderBuilder_1.default();
        this.refactor = new refactor_1.default();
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
        const middleSalaryInDay = ApplicationConfig_1.default.getMiddleSalaryInDay();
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
exports.default = statisticsByFiles;
