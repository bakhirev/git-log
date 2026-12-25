"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POPULAR_TYPES = void 0;
exports.getTypeAndScope = getTypeAndScope;
exports.getTask = getTask;
exports.getTaskNumber = getTaskNumber;
exports.getTaskCode = getTaskCode;
exports.POPULAR_TYPES = [
    'refactor',
    'feat',
    'chore',
    'code style',
    'style',
    'doc',
    'docs',
    'test',
    'update',
    'improve',
    'add',
    'remove',
    'delete',
    'optimize',
    'rename',
    'eslint',
    'revert',
    'merge',
    'fix',
];
const REPLACE_TYPES = {
    add: 'feat',
    remove: 'refactor',
    delete: 'refactor',
    update: 'refactor',
    improve: 'refactor',
    optimize: 'refactor',
    rename: 'refactor',
    eslint: 'style',
    'code style': 'refactor',
};
function getType(message) {
    const findType = exports.POPULAR_TYPES.find((item) => message.indexOf(item) !== -1);
    return REPLACE_TYPES[findType || ''] || findType;
}
function getScope(message) {
    return message
        .replace(/[()]/gim, '')
        .split(',')
        .map((text) => text.trim())?.[0];
}
function getTypeAndScope(message, task) {
    let type = '';
    let scope = '';
    if (!message) {
        return [type, scope];
    }
    let formattedMessage = message.replace(task, '').toLowerCase();
    const messageParts = formattedMessage.split(':');
    if (messageParts.length > 1) {
        // JIRA-1234 type(scope): message
        [type, scope] = messageParts[0].split(/[()]/g).map(v => v.trim());
    }
    if (!type) {
        type = getType(message);
    }
    if (type && !scope && messageParts.length > 1) {
        // JIRA-1234 scope: message
        scope = getScope(messageParts[0].replace(type, ''));
    }
    if (type) { // @ts-ignore
        type = type.split(' ').shift();
    }
    return [type, scope];
}
// [RELEASE-CANDIDATE-1234] - some text
// ABC-123, #123, gh-123
function getTask(message) {
    return ((message || '').match(/(([A-Z]+[-_])|(#)|(gh-)|(GH-))([0-9]+)/gm) || [])[0] || '';
}
// ABC-123 => 123;
const stringToNumber = new Map();
(new Array(100000)).fill(1).map((k, i) => {
    stringToNumber.set(`${i}`, i);
});
function getTaskNumber(task) {
    const onlyNumbers = (task || '').replace(/[^0-9]+/gim, '');
    const number = stringToNumber.get(onlyNumbers);
    if (number)
        return number;
    const value = parseInt(onlyNumbers, 10);
    if (value || value === 0) {
        stringToNumber.set(onlyNumbers, value);
        return value;
    }
    return onlyNumbers;
}
// ABC-123 => 'ABC';
function getTaskCode(task) {
    return (task || '').replace(/[^A-Z]+/gim, '');
}
