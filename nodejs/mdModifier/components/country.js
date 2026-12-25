const { getTextBlock, getListWithCount } = require('../formatter');

function modifyCountry(country) {
  if (!country || typeof country !== 'object') {
    return '';
  }

  const countries = country.totalInfo || [];
  const summary = getTextBlock({
    vpn: getListWithCount(country.vpn || {}),
    devices: getListWithCount(country.devices || {}),
  });

  const blocks = countries.map((item) => getTextBlock({
    country: item.country,
    employments: item.employments,
  }));

  return [summary, ...blocks].filter(Boolean).join('\n\n');
}

module.exports = modifyCountry;
