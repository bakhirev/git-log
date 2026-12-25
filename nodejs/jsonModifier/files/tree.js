function modifyTree(tree) {
  if (!tree || typeof tree !== 'object') {
    return {};
  }

  return {
    tree: tree.tree,
    addedFoldersByAuthor: tree.addedFoldersByAuthor,
  };
}

module.exports = modifyTree;
