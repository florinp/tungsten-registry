// Checks registry.json: every file it lists exists, every dependency on one
// of its own items names an item that exists, on the tag of package.json's
// version.
//
//   node scripts/check.mjs
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ownItem, readRegistry, root, version } from './registry.mjs';

const ref = 'v' + version();
const registry = readRegistry();
const names = new Set(registry.items.map((item) => item.name));
const problems = [];
for (const item of registry.items) {
  for (const file of item.files ?? []) {
    if (!existsSync(join(root, file.path))) {
      problems.push(`${item.name}: ${file.path} does not exist`);
    }
  }
  for (const dep of item.registryDependencies ?? []) {
    if (dep.startsWith('@tungsten/')) {
      problems.push(`${item.name}: ${dep} uses the old namespace; write ${dep.replace('@tungsten/', 'florinp/tungsten-registry/')}#${ref}`);
      continue;
    }
    const own = ownItem(dep);
    if (!own) {
      continue;
    }
    if (!names.has(own.name)) {
      problems.push(`${item.name}: ${dep} names no item`);
    }
    if (own.ref !== ref) {
      problems.push(`${item.name}: ${dep} is not on #${ref}; run node scripts/set-version.mjs`);
    }
  }
}
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`registry.json: ${registry.items.length} items, all on #${ref}`);
