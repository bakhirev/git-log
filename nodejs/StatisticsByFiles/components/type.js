"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _FileGripByType_instances, _FileGripByType_updateFile, _FileGripByType_addNewFile;
Object.defineProperty(exports, "__esModule", { value: true });
class FileGripByType {
    constructor() {
        _FileGripByType_instances.add(this);
        this.commits = new Map();
        this.totalInfo = [];
    }
    clear() {
        this.totalInfo = [];
        this.commits.clear();
    }
    addFile(file) {
        if (!file?.type || file?.name?.[0] === '.')
            return;
        const statistic = this.commits.get(file?.type);
        if (statistic) {
            __classPrivateFieldGet(this, _FileGripByType_instances, "m", _FileGripByType_updateFile).call(this, statistic, file);
        }
        else {
            __classPrivateFieldGet(this, _FileGripByType_instances, "m", _FileGripByType_addNewFile).call(this, file);
        }
    }
    updateTotalInfo() {
        this.totalInfo = Array.from(this.commits.values())
            .sort((a, b) => b.files - a.files);
        this.commits.clear();
    }
}
_FileGripByType_instances = new WeakSet(), _FileGripByType_updateFile = function _FileGripByType_updateFile(statistic, file) {
    if (file.action === 'D') {
        statistic.removedFiles += 1;
    }
    else {
        statistic.files += 1;
    }
}, _FileGripByType_addNewFile = function _FileGripByType_addNewFile(file) {
    this.commits.set(file?.type, {
        type: file?.type,
        task: file?.tasks?.[0],
        path: file?.name,
        files: file.action === 'D' ? 0 : 1,
        removedFiles: file.action === 'D' ? 1 : 0,
    });
};
exports.default = FileGripByType;
