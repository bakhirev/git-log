function keepOnlyTotalInfo(component) {
  if (!component || typeof component !== 'object') {
    return { totalInfo: undefined };
  }

  return {
    totalInfo: component.totalInfo,
  };
}

module.exports = keepOnlyTotalInfo;
