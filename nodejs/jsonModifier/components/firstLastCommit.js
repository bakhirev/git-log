function modifyFirstLastCommit(firstLastCommit) {
  return {
    first: firstLastCommit.minData,
    last: firstLastCommit.maxData,
  };
}

module.exports = modifyFirstLastCommit;
