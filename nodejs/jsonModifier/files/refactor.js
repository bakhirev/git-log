function modifyRefactor(refactor) {
  if (!refactor || typeof refactor !== 'object') {
    return { files: [] };
  }

  return {
    files: Array.isArray(refactor.files) ? refactor.files : [],
  };
}

module.exports = modifyRefactor;
