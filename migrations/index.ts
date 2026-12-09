import * as migration_20261130_155905_initial from './20261130_155905_initial';
import * as migration_20261130_160500_seed_content from './20261130_160500_seed_content';
import * as migration_20261201_123012_blog_posts from './20261201_123012_blog_posts';
import * as migration_20261201_124000_blog_seed from './20261201_124000_blog_seed';
import * as migration_20261201_150339_team_phone from './20261201_150339_team_phone';
import * as migration_20261201_151551_media_blob_key from './20261201_151551_media_blob_key';
import * as migration_20261201_170500_team_yevtushenko from './20261201_170500_team_yevtushenko';
import * as migration_20261202_161435_team_agent_login from './20261202_161435_team_agent_login';
import * as migration_20261202_163944_team_show_on_about from './20261202_163944_team_show_on_about';
import * as migration_20261209_124844_career_office_photos_team_life from './20261209_124844_career_office_photos_team_life';
import * as migration_20261209_131143_career_office_photos_gallery from './20261209_131143_career_office_photos_gallery';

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
  {
    up: migration_20261201_123012_blog_posts.up,
    down: migration_20261201_123012_blog_posts.down,
    name: '20261201_123012_blog_posts',
  },
  {
    up: migration_20261201_124000_blog_seed.up,
    down: migration_20261201_124000_blog_seed.down,
    name: '20261201_124000_blog_seed',
  },
  {
    up: migration_20261201_150339_team_phone.up,
    down: migration_20261201_150339_team_phone.down,
    name: '20261201_150339_team_phone',
  },
  {
    up: migration_20261201_151551_media_blob_key.up,
    down: migration_20261201_151551_media_blob_key.down,
    name: '20261201_151551_media_blob_key',
  },
  {
    up: migration_20261201_170500_team_yevtushenko.up,
    down: migration_20261201_170500_team_yevtushenko.down,
    name: '20261201_170500_team_yevtushenko',
  },
  {
    up: migration_20261202_161435_team_agent_login.up,
    down: migration_20261202_161435_team_agent_login.down,
    name: '20261202_161435_team_agent_login',
  },
  {
    up: migration_20261202_163944_team_show_on_about.up,
    down: migration_20261202_163944_team_show_on_about.down,
    name: '20261202_163944_team_show_on_about',
  },
  {
    up: migration_20261209_124844_career_office_photos_team_life.up,
    down: migration_20261209_124844_career_office_photos_team_life.down,
    name: '20261209_124844_career_office_photos_team_life',
  },
  {
    up: migration_20261209_131143_career_office_photos_gallery.up,
    down: migration_20261209_131143_career_office_photos_gallery.down,
    name: '20261209_131143_career_office_photos_gallery'
  },
];
