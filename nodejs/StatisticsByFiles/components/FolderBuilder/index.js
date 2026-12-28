const { createFolder, updateFolder, updateTotalInfoAboutFolder } = require("./createUpdateTotal");
class FileGripByFolder {
    constructor() {
        this.tree = createFolder();
        this.folders = [];
        // achievements
        this.addedFoldersByAuthor = {};
    }
    clear() {
        this.tree = createFolder();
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
                const newFolder = createFolder(folderName, path, file);
                prev.set(folderName, newFolder);
                this.folders.push(newFolder);
                prev = newFolder.content;
            }
            else {
                updateFolder(folder, file);
                prev = folder.content;
            }
        }
        prev.set(file.name, file);
    }
    updateTotalInfo(middleSalaryInDay) {
        this.folders.forEach((folder) => {
            updateTotalInfoAboutFolder(folder, middleSalaryInDay);
            const author = folder.createAuthor || '';
            if (!this.addedFoldersByAuthor[author])
                this.addedFoldersByAuthor[author] = [];
            this.addedFoldersByAuthor[author].push(folder.pathString);
        });
        this.folders = [];
    }
}

module.exports = FileGripByFolder;
