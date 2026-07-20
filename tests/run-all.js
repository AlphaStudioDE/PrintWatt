const { spawnSync } = require('child_process');
for (const test of ['test-gcode-parser.js', 'test-bgcode-parser.js', 'test-3mf-parser.js', 'test-guide-i18n.js', 'test-i18n-core.js', 'test-dryer-data.js', 'test-printer-catalog.js', 'test-material-profiles.js', 'test-material-paths.js', 'test-advisor-scenarios.js', 'test-advisor-v09.js', 'test-measurement-exchange.js']) {
  const result = spawnSync(process.execPath, [`${__dirname}/${test}`], { stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status || 1);
}
console.log('All PrintWatt parser tests passed.');

require("./test-share-codec.js");
