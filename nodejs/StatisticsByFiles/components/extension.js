"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _FileGripByExtension_instances, _FileGripByExtension_updateFile, _FileGripByExtension_addNewFile;
Object.defineProperty(exports, "__esModule", { value: true });
const IGNORE_LIST = new Set([
    '.eslintrc',
    '.gitignore',
    'package.json',
    'package-lock.json',
    'tsconfig.json',
]);
class FileGripByExtension {
    constructor() {
        _FileGripByExtension_instances.add(this);
        this.commits = new Map();
        this.totalInfo = [];
    }
    clear() {
        this.totalInfo = [];
        this.commits.clear();
    }
    addFile(file) {
        if (!file?.extension || IGNORE_LIST.has(file.name))
            return;
        const statistic = this.commits.get(file?.extension);
        if (statistic) {
            __classPrivateFieldGet(this, _FileGripByExtension_instances, "m", _FileGripByExtension_updateFile).call(this, statistic, file);
        }
        else {
            __classPrivateFieldGet(this, _FileGripByExtension_instances, "m", _FileGripByExtension_addNewFile).call(this, file);
        }
    }
    updateTotalInfo() {
        this.totalInfo = Array.from(this.commits.values())
            .sort((a, b) => b.files - a.files);
        this.commits.clear();
    }
}
_FileGripByExtension_instances = new WeakSet(), _FileGripByExtension_updateFile = function _FileGripByExtension_updateFile(statistic, file) {
    if (file.action === 'D') {
        statistic.removedFiles += 1;
    }
    else {
        statistic.files += 1;
    }
}, _FileGripByExtension_addNewFile = function _FileGripByExtension_addNewFile(file) {
    this.commits.set(file?.extension, {
        extension: file?.extension,
        task: file?.tasks?.[0],
        path: file?.name,
        files: file.action === 'D' ? 0 : 1,
        removedFiles: file.action === 'D' ? 1 : 0,
    });
};
exports.default = FileGripByExtension;
