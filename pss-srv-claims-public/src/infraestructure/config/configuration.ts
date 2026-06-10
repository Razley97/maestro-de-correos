import dotenv from 'dotenv';

dotenv.config();

export default () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV,
  seedEnable: false,
  accessManagerAdmin: {
    url: process.env.URL_AM_ADMIN,
  },
  database: {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    synchronize: false,
    logging: process.env.DB_LOGS !== 'DISABLED',
    migrationsRun: false,
  },
  sharepoint: {
    url: process.env.SHAREPOINT_SRV_URL,
  }
});
