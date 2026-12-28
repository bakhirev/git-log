const { ONE_DAY } = require("../../formatter");
function getDaysBetween(from, to) {
    return to > from ? Math.ceil((to - from) / ONE_DAY) : 1;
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

module.exports = {
  getDaysBetween,
  createMap,
  incrementMap,
  createUniqValues,
  incrementUniqValues,
};
