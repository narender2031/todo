const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const outputDir = path.join(root, '.expo-build-check');
const reactNativeCli = path.join(root, 'node_modules', 'react-native', 'local-cli', 'cli.js');
const entryFile = path.join(root, 'node_modules', 'expo', 'AppEntry.js');

fs.mkdirSync(outputDir, { recursive: true });

const existingNodeOptions = process.env.NODE_OPTIONS || '';
const nodeOptions = `${existingNodeOptions} --openssl-legacy-provider`.trim();

const result = spawnSync(
  process.execPath,
  [
    reactNativeCli,
    'bundle',
    '--entry-file',
    entryFile,
    '--platform',
    'ios',
    '--dev',
    'false',
    '--bundle-output',
    path.join(outputDir, 'main.jsbundle'),
    '--assets-dest',
    outputDir,
  ],
  {
    cwd: root,
    env: {
      ...process.env,
      NODE_OPTIONS: nodeOptions,
    },
    stdio: 'inherit',
  }
);

if (result.error) {
  throw result.error;
}

process.exit(result.status === null ? 1 : result.status);
