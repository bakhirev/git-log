const { template, getListWithCount, getItems } = require('../formatter');

const SUMMARY_TEXT = `
          VPN usage by location: {vpn}. Devices mentioned in commits: {devices}.`;

const COUNTRY_TEXT = `
          Judging by the time zone and email, the following employees are located in {country}: {employments}.`;

function modifyCountry(data) {
  if (!data || typeof data !== 'object') {
    return '';
  }

  const countries = getItems(data);
  const summary = template({
    vpn: data.vpn || {},
    devices: data.devices || {},
  })
    .formatter({
      vpn: getListWithCount,
      devices: getListWithCount,
    })
    .string(SUMMARY_TEXT);

  const blocks = countries.map((item) => template(item).string(COUNTRY_TEXT));

  return [summary, ...blocks].filter(Boolean).join('\n');
}

module.exports = modifyCountry;
