export default () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.ENVIROMENT,
  accessManagerAdmin: {
    url: process.env.URL_AM_ADMIN,
  },
  accessManagerAuth: {
    url: process.env.URL_AM_AUTH,
  },
  pssClaim: {
    url: process.env.PSS_SERV_CLAIMS_URL,
  },
});
