import type { UserConfig } from '@commitlint/types';
const Configuration: UserConfig = {
  extends: ['@commitlint/config-conventional'],
  ignores: [
    (commit) => commit === 'e495d6ca493da7818370b3b65b11b2b9fbd50185',
  ],
};

export default Configuration;
