const { createProxyMiddleware } = require('http-proxy-middleware');

const SERVER_ENVIRONMENT = process.env.REACT_APP_SERVER_ENVIRONMENT;
const SERVER_URL = process.env.REACT_APP_API;

module.exports = (app) => {
  app.use(
    `${SERVER_ENVIRONMENT}/*`,
    createProxyMiddleware({
      target: SERVER_URL,
      changeOrigin: true,
    })
  );
};
