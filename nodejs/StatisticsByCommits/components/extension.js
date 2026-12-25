"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByExtension_instances, _StatisticsByExtension_updateStatistic, _StatisticsByExtension_getNewExtension;
Object.defineProperty(exports, "__esModule", { value: true });
const IGNORE_LIST = [
    '.eslintrc',
    '.gitignore',
    'package.json',
    'package-lock.json',
    'tsconfig.json',
];
class StatisticsByExtension {
    constructor() {
        _StatisticsByExtension_instances.add(this);
        this.totalInfo = [];
        this.totalInfoByName = {};
    }
    clear() {
        this.totalInfo = [];
        this.totalInfoByName = {};
    }
    updateTotalInfo(fileList, removedFileList) {
        const refExtensionStatistic = {};
        fileList.forEach((file) => {
            __classPrivateFieldGet(this, _StatisticsByExtension_instances, "m", _StatisticsByExtension_updateStatistic).call(this, file, refExtensionStatistic, 'current');
        });
        removedFileList.forEach((file) => {
            __classPrivateFieldGet(this, _StatisticsByExtension_instances, "m", _StatisticsByExtension_updateStatistic).call(this, file, refExtensionStatistic, 'removed');
        });
        this.totalInfo = Object.entries(refExtensionStatistic)
            .sort((a, b) => b[1].current.count - a[1].current.count)
            .map((item) => {
            if (item[1].removed.count !== 1 && item[1].current.count !== 1) {
                item[1].path = null;
            }
            return item[1];
        });
        this.totalInfoByName = refExtensionStatistic;
    }
}
_StatisticsByExtension_instances = new WeakSet(), _StatisticsByExtension_updateStatistic = function _StatisticsByExtension_updateStatistic(file, group, type) {
    if (!file.extension
        || IGNORE_LIST.includes(file.name))
        return;
    if (!group[file.extension]) {
        group[file.extension] = __classPrivateFieldGet(this, _StatisticsByExtension_instances, "m", _StatisticsByExtension_getNewExtension).call(this, file);
    }
    group[file.extension][type].files[file.id] = file.name;
    group[file.extension][type].count += 1;
}, _StatisticsByExtension_getNewExtension = function _StatisticsByExtension_getNewExtension(file) {
    return {
        extension: file?.extension,
        authors: {},
        task: file?.tasks?.[0],
        path: file?.name,
        current: {
            files: {},
            count: 0,
        },
        removed: {
            files: {},
            count: 0,
        },
    };
};
exports.default = StatisticsByExtension;
