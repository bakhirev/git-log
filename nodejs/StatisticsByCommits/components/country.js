var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByCountry_instances, _StatisticsByCountry_addAuthor;
const { increment } = require("../../Math");
const { getVpnList, getTravels } = require("../../getCommitObjectsFromText/getCountryDistance");
class StatisticsByCountry {
    constructor() {
        _StatisticsByCountry_instances.add(this);
        this.countries = new Map();
        this.vpn = {};
        this.devices = {};
        this.totalInfo = [];
    }
    clear() {
        this.countries.clear();
        this.vpn = {};
        this.devices = {};
        this.totalInfo = [];
    }
    updateTotalInfo(statisticsByAuthor) {
        statisticsByAuthor.totalInfo.forEach((author) => {
            const vpnList = getVpnList(author.countries || []);
            author.countries = getTravels(author.countries || [], vpnList);
            __classPrivateFieldGet(this, _StatisticsByCountry_instances, "m", _StatisticsByCountry_addAuthor).call(this, author.lastCountry || 'unknown', author.author);
            increment(this.devices, author.device || 'unknown');
            Array.from(vpnList.keys()).forEach((country) => {
                increment(this.vpn, country);
            });
        });
        this.totalInfo = Array.from(this.countries.values())
            .sort((a, b) => b.employments.length - a.employments.length);
        this.countries.clear();
    }
}
_StatisticsByCountry_instances = new WeakSet(), _StatisticsByCountry_addAuthor = function _StatisticsByCountry_addAuthor(country, author) {
    const statistic = this.countries.get(country);
    if (statistic) {
        statistic.employments.push(author);
    }
    else {
        this.countries.set(country, {
            country,
            employments: [author],
        });
    }
};

module.exports = StatisticsByCountry;
