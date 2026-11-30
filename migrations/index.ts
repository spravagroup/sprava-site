import * as migration_20261130_155905_initial from './20261130_155905_initial';
import * as migration_20261130_160500_seed_content from './20261130_160500_seed_content';

export const migrations = [
  {
    up: migration_20261130_155905_initial.up,
    down: migration_20261130_155905_initial.down,
    name: '20261130_155905_initial',
  },
  {
    up: migration_20261130_160500_seed_content.up,
    down: migration_20261130_160500_seed_content.down,
    name: '20261130_160500_seed_content',
  },
];
