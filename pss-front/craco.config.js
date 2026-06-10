module.exports = {
  webpack: {
    configure: (webpackConfig, { env, paths }) => {
      // Customize the webpack configuration here
      webpackConfig.resolve.fallback = {
        fs: false,
        os: false,
        path: false,
      };
      return webpackConfig;
    },
  },
};
