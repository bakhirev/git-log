function modifyAuthor(author) {
  delete author.commits;
  delete author.totalInfoByName;
  return author;
}

module.exports = modifyAuthor;
