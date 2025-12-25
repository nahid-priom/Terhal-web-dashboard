const Configuration = {
  extends: ['@commitlint/config-conventional'],
  ignores: [
    // Ignore merge commits (they don't follow conventional format)
    (commit: string) => commit.startsWith('Merge '),
    // Ignore the problematic commit with typo that's already in history
    (commit: string) => commit === 'fix packeg' || commit.includes('fix packeg'),
    // Ignore empty commits
    (commit: string) => commit.trim().length === 0,
  ],
};

export default Configuration;
