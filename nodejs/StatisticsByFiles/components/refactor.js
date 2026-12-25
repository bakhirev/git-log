"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function isCorrectFile(file) {
    return !(file.action === 'D'
        || file.path.length < 3
        || !file.extension
        || { json: true, xml: true, md: true, config: true }[file.extension]
        || { test: true, config: true }[file.type]);
}
function getFilesByProperty(list, property) {
    list.sort((a, b) => b[property] - a[property]);
    return list
        .slice(0, 20)
        .map((file) => [file.id, file]);
}
class FileGripByRefactor {
    constructor() {
        this.files = [];
    }
    updateTotalInfo(files) {
        const list = files.filter(isCorrectFile);
        const filesWithProblems = [
            ...getFilesByProperty(list, 'lines'),
            ...getFilesByProperty(list, 'totalDays'),
            ...getFilesByProperty(list, 'totalTasks'),
        ];
        const uniqueFilesWithProblems = Array.from((new Map(filesWithProblems)).values()).filter((file) => (file.lines > 50 && file.totalDays > 10));
        uniqueFilesWithProblems.sort((a, b) => b.totalDays - a.totalDays);
        this.files = uniqueFilesWithProblems;
    }
    clear() {
        this.files = [];
    }
}
exports.default = FileGripByRefactor;
