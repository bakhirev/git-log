"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const createUpdateTotal_1 = require("./createUpdateTotal");
class FileGripByFolder {
    constructor() {
        this.tree = (0, createUpdateTotal_1.createFolder)();
        this.folders = [];
        // achievements
        this.addedFoldersByAuthor = {};
    }
    clear() {
        this.tree = (0, createUpdateTotal_1.createFolder)();
        this.folders = [];
    }
    addFile(file) {
        let prev = this.tree.content;
        // for performance
        for (let index = 0, l = file.path.length; index < l; index++) {
            const folderName = file.path[index];
            const folder = prev.get(folderName);
            if (!folder?.content) {
                const path = file.path.slice(0, index);
                const newFolder = (0, createUpdateTotal_1.createFolder)(folderName, path, file);
                prev.set(folderName, newFolder);
                this.folders.push(newFolder);
                prev = newFolder.content;
            }
            else {
                (0, createUpdateTotal_1.updateFolder)(folder, file);
                prev = folder.content;
            }
        }
        prev.set(file.name, file);
    }
    updateTotalInfo(middleSalaryInDay) {
        this.folders.forEach((folder) => {
            (0, createUpdateTotal_1.updateTotalInfoAboutFolder)(folder, middleSalaryInDay);
            const author = folder.createAuthor || '';
            if (!this.addedFoldersByAuthor[author])
                this.addedFoldersByAuthor[author] = [];
            this.addedFoldersByAuthor[author].push(folder.pathString);
        });
        this.folders = [];
    }
}
exports.default = FileGripByFolder;
