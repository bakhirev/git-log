"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = getDevice;
function getDevice(company) {
    return company && (/(MACBOOK)|(-AIR)|(-IMAC)/gi).test(company)
        ? 'MacBook'
        : '';
}
