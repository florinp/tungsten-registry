// Points every dependency between this registry's items at the tag of
// package.json's version. `npm version <version>` runs it before it commits
// and tags, so the tag's registry.json installs only from that tag.
//
//   node scripts/set-version.mjs
import { ownItem, readRegistry, repo, version, writeRegistry } from './registry.mjs';

const ref = 'v' + version();
const registry = readRegistry();
let changed = 0;
for (const item of registry.items) {
  item.registryDependencies = item.registryDependencies?.map((dep) => {
    const own = ownItem(dep);
    if (!own || own.ref === ref) {
      return dep;
    }
    changed++;
    return `${repo}/${own.name}#${ref}`;
  });
}
writeRegistry(registry);
console.log(`registry.json: ${changed} dependencies now on #${ref}`);
