// Zapier loads this file. The app is written in TypeScript under src/ and built by Bun into dist/ (`bun run build`;
// `zapier-platform push` runs it through the `_zapier-build` script).
module.exports = require('./dist/index.js').default;
