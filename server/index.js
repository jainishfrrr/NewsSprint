// Load .env before any module reads process.env.
try {
  process.loadEnvFile(require('path').join(__dirname, '..', '.env'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const config = require('./config');
const app = require('./app');

app.listen(config.port, (error) => {
  if (error) throw error;
  console.log(`NewsSprint API on http://localhost:${config.port}`);
  if (!config.gnews.key) console.warn('GNEWS_API_KEY is not set: news requests will return a setup message.');
  if (!config.ai.key) console.warn('AI_API_KEY is not set: summaries are disabled.');
});
