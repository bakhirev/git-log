"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _StatisticsByServer_instances, _StatisticsByServer_updateCommitByServer, _StatisticsByServer_addCommitByServer, _StatisticsByServer_updateServerGroup, _StatisticsByServer_getServerGroup;
Object.defineProperty(exports, "__esModule", { value: true });
// ssh://github.com:team/simple
// github.com:team/simple
function getProtocolDomain(url) {
    const portIndex = url.indexOf('//');
    const [protocol, fullDomain] = url.split(/\/+/g);
    return (portIndex === -1)
        ? ['', protocol]
        : [protocol, fullDomain];
}
// user:pass@example.com:80 -> [example.com, 80, user, pass]
function getHostnamePortLoginPass(text) {
    const parts = (text || '').split(/[@:]/g);
    const hostname = parts[0] || '';
    const port = parts[1] || '';
    if (parts.length === 1)
        return [hostname];
    if (parts.length === 2)
        return [hostname, port];
    return [hostname, port, parts[2], parts[3]];
}
class StatisticsByServer {
    constructor() {
        _StatisticsByServer_instances.add(this);
        this.commits = new Map();
        this.totalInfo = [];
    }
    clear() {
        this.commits.clear();
        this.totalInfo = [];
    }
    addCommit(commit) {
        if (!commit.server)
            return;
        const statistic = this.commits.get(commit.server);
        if (statistic) {
            __classPrivateFieldGet(this, _StatisticsByServer_instances, "m", _StatisticsByServer_updateCommitByServer).call(this, statistic, commit);
        }
        else {
            __classPrivateFieldGet(this, _StatisticsByServer_instances, "m", _StatisticsByServer_addCommitByServer).call(this, commit);
        }
    }
    updateTotalInfo() {
        const list = Array.from(this.commits.values());
        const groups = new Map();
        list.forEach((item) => {
            const group = groups.get(item.domain);
            if (group) {
                __classPrivateFieldGet(this, _StatisticsByServer_instances, "m", _StatisticsByServer_updateServerGroup).call(this, group, item);
            }
            else {
                groups.set(item.domain, __classPrivateFieldGet(this, _StatisticsByServer_instances, "m", _StatisticsByServer_getServerGroup).call(this, item));
            }
        });
        this.totalInfo = Array.from(groups.values());
        this.commits.clear();
    }
}
_StatisticsByServer_instances = new WeakSet(), _StatisticsByServer_updateCommitByServer = function _StatisticsByServer_updateCommitByServer(statistic, commit) {
    statistic.commits += 1;
    statistic.to = commit.timestamp;
}, _StatisticsByServer_addCommitByServer = function _StatisticsByServer_addCommitByServer(commit) {
    let [protocol, fullDomain, hostname, port, domain] = ['', '', '', '', ''];
    // new URL not work for incorrect string. Use manual parser
    if (commit.server[0] !== '/') {
        [protocol, fullDomain] = getProtocolDomain(commit.server);
        [hostname, port] = getHostnamePortLoginPass(fullDomain);
        domain = hostname.split('.').slice(-2).join('.');
    }
    this.commits.set(commit.server, {
        url: commit.server,
        commits: 1,
        port,
        domain: domain || 'local',
        protocol: protocol.replace(':', '').toUpperCase(),
        hostname: hostname,
        from: commit.milliseconds,
        to: commit.milliseconds,
    });
}, _StatisticsByServer_updateServerGroup = function _StatisticsByServer_updateServerGroup(group, item) {
    group.from = item.from < group.from ? item.from : group.from;
    group.to = item.to > group.to ? item.to : group.to;
    group.children.push(item);
}, _StatisticsByServer_getServerGroup = function _StatisticsByServer_getServerGroup(item) {
    return {
        domain: item.domain,
        from: item.from,
        to: item.to,
        children: [item],
    };
};
exports.default = StatisticsByServer;
