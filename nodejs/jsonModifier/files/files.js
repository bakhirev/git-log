function modifyFiles(files) {
  if (!files || typeof files !== 'object') {
    return { list: [] };
  }

  delete files.refFileIds;
  delete files.refRemovedFileIds;
  delete files.refExtensionType;
  return files;
}

module.exports = modifyFiles;
