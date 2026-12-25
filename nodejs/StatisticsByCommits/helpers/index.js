"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDaysBetween = getDaysBetween;
exports.createMap = createMap;
exports.incrementMap = incrementMap;
exports.createUniqValues = createUniqValues;
exports.incrementUniqValues = incrementUniqValues;
const formatter_1 = require("../../formatter");
function getDaysBetween(from, to) {
    return to > from ? Math.ceil((to - from) / formatter_1.ONE_DAY) : 1;
}
function createMap(key, value) {
    return new Map(key ? [[key, value ?? 1]] : []);
}
function incrementMap(map, key, value) {
    if (!key)
        return;
    const prev = map.get(key) || 0;
    map.set(key, prev + (value ?? 1));
}
function createUniqValues(key) {
    return new Set(key ? [key] : []);
}
function incrementUniqValues(map, key) {
    if (key)
        map.add(key);
}
