function modify(data) {
  return Object
    .entries(data.totalInfoByName)
    .map(([author, tasks]) => ({
      author,
      tasks: tasks.map(task => task.task),
    }));
}

module.exports = modify;
