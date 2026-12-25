const EmailType = {
  MAIL: 1,
  COMPANY: 2,
  ACCOUNT: 3,
  GITHUB: 4,
  NETWORK: 5,
  DEVICE: 6,
  UNKNOWN: 7,
};

const COMMIT_TYPE = {
  PR_BITBUCKET: 'PR_BITBUCKET',
  PR_GITHUB: 'PR_GITHUB',
  PR_GITLAB: 'PR_GITLAB',
  MERGE: 'MERGE',
  AUTO_MERGE: 'AUTO_MERGE',
};

module.exports = {
  EmailType,
  COMMIT_TYPE,
};
