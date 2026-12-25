function keepOnlyTotalInfo(component) {
  if (!component || typeof component !== 'object') {
    return {};
  }

  return component.totalInfo;
}

module.exports = keepOnlyTotalInfo;
