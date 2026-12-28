var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _FileGripByPaths_instances, _FileGripByPaths_getNewDirtyFile, _FileGripByPaths_updateDirtyFile, _FileGripByPaths_renameFile, _FileGripByPaths_removeFile;
const { increment } = require("../../../Math");
const { updateTotalInfoAboutDirtyFile, createDirtyFile, updateDirtyFile } = require("./createUpdateTotal");
class FileGripByPaths {
    constructor() {
        _FileGripByPaths_instances.add(this);
        this.list = [];
        this.refFileIds = new Map();
        this.refRemovedFileIds = new Map();
        this.refExtensionType = new Map(); // TODO: remove me?
    }
    clear() {
        this.list = [];
        this.refFileIds.clear();
        this.refRemovedFileIds.clear();
        this.refExtensionType.clear();
    }
    addCommit(fileChange, commit) {
        // TODO: performance
        let file = this.refFileIds.get(fileChange.id);
        if (!file)
            file = this.refFileIds.get(fileChange.newId);
        if (file) {
            __classPrivateFieldGet(this, _FileGripByPaths_instances, "m", _FileGripByPaths_updateDirtyFile).call(this, file, fileChange, commit);
        }
        else {
            file = __classPrivateFieldGet(this, _FileGripByPaths_instances, "m", _FileGripByPaths_getNewDirtyFile).call(this, fileChange, commit);
            this.refFileIds.set(fileChange.id, file);
        }
        if (fileChange.newId) {
            __classPrivateFieldGet(this, _FileGripByPaths_instances, "m", _FileGripByPaths_renameFile).call(this, file, fileChange.newId);
        }
    }
    updateTotalInfo(callback, middleSalaryInDay) {
        const list = Array.from(this.refFileIds.values());
        for (let i = 0; i < list.length; i++) {
            const file = list[i];
            updateTotalInfoAboutDirtyFile(file, middleSalaryInDay);
            if (file.type) {
                let refExtensionType = this.refExtensionType.get(file.extension);
                if (!refExtensionType) {
                    refExtensionType = {};
                    this.refExtensionType.set(file.extension, refExtensionType);
                }
                increment(refExtensionType, file.type);
            }
            if (file.lines === 0
                || file.action === 'D'
                || file.action === 'A') {
                __classPrivateFieldGet(this, _FileGripByPaths_instances, "m", _FileGripByPaths_removeFile).call(this, file);
            }
            callback(file);
        }
        this.list = list;
    }
}
_FileGripByPaths_instances = new WeakSet(), _FileGripByPaths_getNewDirtyFile = function _FileGripByPaths_getNewDirtyFile(fileChange, commit) {
    return createDirtyFile(fileChange, commit);
}, _FileGripByPaths_updateDirtyFile = function _FileGripByPaths_updateDirtyFile(file, fileChange, commit) {
    updateDirtyFile(file, fileChange, commit);
}, _FileGripByPaths_renameFile = function _FileGripByPaths_renameFile(file, newId) {
    const oldFile = this.refFileIds.get(file.id);
    this.refFileIds.set(newId, oldFile);
    this.refFileIds.delete(file.id);
    file.id = newId;
}, _FileGripByPaths_removeFile = function _FileGripByPaths_removeFile(file) {
    file.action = 'D';
    this.refRemovedFileIds.set(file.id, file);
    this.refFileIds.delete(file.id);
};

module.exports = FileGripByPaths;
