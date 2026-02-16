import type { UserConfig } from '@commitlint/types';

const Configuration: UserConfig = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      ['build', 'chore', 'ci', 'docs', 'feat', 'fix', 'perf', 'refactor', 'revert', 'style', 'test', 'wip'],
    ],
  },
  ignores: [
    // auto-generated commits
    (message) => message.startsWith('Merge'),
    (message) => message.startsWith('Revert'),

    // legacy bad commit (already merged & reverted)
    (message) => message.trim() === 'fix packeg',
  ],
};

export default Configuration;
