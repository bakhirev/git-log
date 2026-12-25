"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getClearTaskMessage = getClearTaskMessage;
function getClearTaskMessage(originText, task, types, scope) {
    const message = [task, types, scope]
        .flat()
        .filter(v => v)
        .reduce((text, item) => text.replaceAll(item, ''), originText || '')
        .replace(/([)(}{:#_-])|([\[\]])/gm, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
    return message.length > 150
        ? `${message.substring(0, 140)}...`
        : message;
}
