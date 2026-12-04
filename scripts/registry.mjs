// Shared by the scripts: where the registry is, its GitHub address, and
// how its items refer to each other.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// The GitHub repository the shadcn CLI installs from. An item depends on
// another as `florinp/tungsten-registry/<name>#v<version>`: the CLI does not
// pass a ref on to dependencies, so each one carries its own.
export const repo = 'florinp/tungsten-registry';

export function version() {
  return JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
}

export function readRegistry() {
  return JSON.parse(readFileSync(join(root, 'registry.json'), 'utf8'));
}

export function writeRegistry(registry) {
  writeFileSync(join(root, 'registry.json'), JSON.stringify(registry, null, 2) + '\n');
}

// ownItem returns the item name a registry dependency names in this
// registry, with its ref, or null for any other dependency.
export function ownItem(dep) {
  if (!dep.startsWith(repo + '/')) {
    return null;
  }
  const [name, ref] = dep.slice(repo.length + 1).split('#');
  return { name, ref };
}
