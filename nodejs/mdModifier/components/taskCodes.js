const { template, formatDate, formatMonth, getItems } = require('../formatter');

const COMMON = `
          The commits are signed with task numbers. The task number prefix usually indicates
          the department (work group) that is responsible for this area of work.
          Thus, we can group the data by the task number prefix and obtain the following information
          about the departments.{br}{br}`;

const DEPARTMENT = `
          Task code "{taskCode}" collected {tasks} tasks from {from} to {to} ({totalDays} days,
          {totalDaysWorked} days with commits) with {totalAuthors} authors. The average task
          size was {linesInTask} lines. Status: {status}. Authors: {authors}. Details by months: {months}
          {br}{br}`;

const AUTHOR_INFO = `{author}: {totalTasks} tasks, {totalDays} days (from {firstCommit} to {lastCommit})`;
const MONTH_INFO = `
    - {year}-{month} tasks {newTaskInMonth} new, {tasksFixedThisGroup} fixed, {tasksInBacklog} in backlog.
    The possible number of people in department {allUsersInDepartment}.`;

function modifyTaskCodes(data) {
  const common = template({}).string(COMMON);
  return common + getItems(data).map((item) => {
    const authors = template(item.authors || [])
      .formatter({
        firstCommit: formatDate,
        lastCommit: formatDate,
      })
      .string(AUTHOR_INFO);

    const months = template(item.months || [])
      .formatter({
        month: formatMonth,
      })
      .suffix()
      .string(MONTH_INFO);

    return template({
      ...item,
      from: formatDate(item.from),
      to: formatDate(item.to),
      status: item.isActive ? 'still active' : 'no longer active',
      authors,
      months,
    }).string(DEPARTMENT);
  }).join('');
}

module.exports = modifyTaskCodes;
