# tungsten-registry

The `@tungsten` shadcn registry: the React components of [Tungsten](https://github.com/florinp/tungsten) admin panels (the shell, fields, columns, entries, modals and widgets). It's a [GitHub registry](https://ui.shadcn.com/docs/registry/github): the shadcn CLI reads `registry.json` and the files under `src/` straight from this repository, so there is no build step and nothing to host.

You don't normally install from it by hand. `laravel tungsten:install` and `laravel tungsten:upgrade` install the items at the tag of the Go module's version, and copy them into the app's `resources/js/components/tungsten/`, where they're yours to edit.

To install an item yourself:

```sh
npx shadcn@4.24.0 add florinp/tungsten-registry/panel#v0.2.1
```

## Layout

| Path | What it is |
|---|---|
| `registry.json` | The items. Each one depends on the others as `florinp/tungsten-registry/<item>#v<version>`, because the CLI doesn't pass a ref on to dependencies. |
| `src/` | The component sources, written against Base UI. |
| `variants/radix/` | The files that differ on Radix. Only `lib/slot.tsx` does, so the base adapter is two items, `slot` and `slot-radix`, and the installer picks one from the `style` in the app's `components.json`. |
| `scripts/` | Checking, building for local use, and setting the version. |

## Versions

The registry's version is the Go module's and `@tungsten-admin/core`'s. Release it with:

```sh
npm version 1.0.0     # rewrites every dependency to #v1.0.0, commits and tags v1.0.0
git push --follow-tags
```

`node scripts/check.mjs` fails when a file is missing or a dependency isn't on the version in `package.json`.

## Trying changes without pushing

```sh
node scripts/build-local.mjs            # writes dist/<item>.json
```

`dist/` holds every item as JSON, with the dependencies between items rewritten to absolute paths in `dist/`. Pass the directory to the installer, and the shadcn CLI installs from it without GitHub:

```sh
laravel tungsten:install --registry /path/to/tungsten-registry/dist --core /path/to/tungsten-admin-core-0.2.1.tgz
```

The Tungsten repository's upgrade test and its CI fixture use the same build.

## License

MIT. See [LICENSE](LICENSE).
