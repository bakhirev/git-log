function getDevice(company) {
    return company && (/(MACBOOK)|(-AIR)|(-IMAC)/gi).test(company)
        ? 'MacBook'
        : '';
}

module.exports = getDevice;
