// Builds every item into a directory of item JSON files that the shadcn CLI
// installs from without GitHub, for the Go repository's tests, its CI
// fixture and trying changes before they are pushed.
//
//   node scripts/build-local.mjs [--out <dir>]
//
// The items depend on each other by GitHub address, so each dependency is
// rewritten to the absolute path of the built item. Pass the directory to
// tungsten:install or tungsten:upgrade as --registry.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { ownItem, root } from './registry.mjs';

// The shadcn CLI the Tungsten installer pins.
const shadcn = 'shadcn@4.24.0';

const { values } = parseArgs({ options: { out: { type: 'string', default: join(root, 'dist') } } });
const out = resolve(values.out);
rmSync(out, { recursive: true, force: true });
execFileSync('npx', ['-y', shadcn, 'build', 'registry.json', '-o', out], { cwd: root, stdio: 'inherit' });

for (const file of readdirSync(out)) {
  if (!file.endsWith('.json') || file === 'registry.json') {
    continue;
  }
  const path = join(out, file);
  const item = JSON.parse(readFileSync(path, 'utf8'));
  if (!item.registryDependencies) {
    continue;
  }
  item.registryDependencies = item.registryDependencies.map((dep) => {
    const own = ownItem(dep);
    return own ? join(out, own.name + '.json') : dep;
  });
  writeFileSync(path, JSON.stringify(item, null, 2) + '\n');
}
console.log(`built ${out}`);
