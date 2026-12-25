"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = getCommitObjectsFromText;
const getCommitInfo_1 = __importStar(require("./getCommitInfo"));
const getEmailAuthor_1 = require("./getEmailAuthor");
const getFileChanges_1 = require("./getFileChanges");
function updateLineTotal(commit, line) {
    commit.added += line.addedLines || 0;
    commit.removed += line.removedLines || 0;
    commit.changes += line.changedLines || 0;
}
function isNumStatLine(message) {
    return message[1] === '\t'
        || message[2] === '\t'
        || message[3] === '\t'
        || message[4] === '\t'
        || message[5] === '\t'
        || message[6] === '\t'
        || message[7] === '\t';
}
function getCommitObjectsFromText(report) {
    let commit = null;
    const commits = [];
    let files = [];
    let fileNumIndex = 0;
    let fileChanges = null;
    // let firstMonday = 0;
    for (let i = 0; i < report.length; i += 1) {
        const message = report[i];
        if (!message)
            continue;
        if (message[0] === ':') {
            // парсинг файлов формата --raw
            // ":000000 100644 0000000 496d1ef A	.browserlistrc"
            // ":000000 100644 0000000 496d1ef R100	.browserlistrc"
            const line = (0, getFileChanges_1.getRawInfo)(message);
            fileChanges = (0, getFileChanges_1.getInfoFromPath)(line.path);
            fileChanges.action = line.action;
            files.push(fileChanges);
        }
        else if (isNumStatLine(message)) {
            // парсинг файлов формата --num-stat
            // "1	0	.browserlistrc"
            const line = (0, getFileChanges_1.getNumStatInfo)(message);
            fileChanges = files[fileNumIndex];
            if (!fileChanges) {
                fileChanges = (0, getFileChanges_1.getInfoFromPath)(line.path);
                files.push(fileChanges);
            }
            fileNumIndex += 1;
            fileChanges.addedLines = line.addedLines;
            fileChanges.removedLines = line.removedLines;
            fileChanges.changedLines = line.changedLines;
            updateLineTotal(commit, line);
        }
        else {
            // парсинг коммита
            // "2021-02-09T16:08:15+03:00>Albert>instein@mail.de>feat(init): added the speed of light"
            if (commit)
                commit.fileChanges = files;
            files = [];
            fileNumIndex = 0;
            commit = (0, getCommitInfo_1.default)(message);
            // const monday = commit.milliseconds - commit.day * ONE_DAY;
            // if (firstMonday) {
            //   commit.week = Math.floor((firstMonday - monday) / ONE_WEEK);
            // } else {
            //   firstMonday = monday;
            // }
            commits.push(commit);
        }
    }
    if (commit)
        commit.fileChanges = files;
    (0, getEmailAuthor_1.clearRenameCache)();
    (0, getCommitInfo_1.clearCache)();
    return commits;
}
