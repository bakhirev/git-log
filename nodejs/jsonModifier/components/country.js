function modifyCountry(country) {
  delete country.countries;
  return country;
}

module.exports = modifyCountry;
