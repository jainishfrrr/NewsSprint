// Used by `npm start` only: forwards API calls to the Express server.
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function setupProxy(app) {
  app.use('/api', createProxyMiddleware({ target: `http://localhost:${process.env.API_PORT || 5050}` }));
};
