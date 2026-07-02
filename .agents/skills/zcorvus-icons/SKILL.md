---
name: zcorvus-icons
description: Use ZCorvus Icons packages in consumer apps. Trigger when installing or using @zcorvus/icons, @zcorvus/icons-react, or @zcorvus/icons-web in React, Next.js, plain HTML, Web Components, SVG-string, icon-picker, migration, accessibility, styling, bundle-optimization, dynamic-icon, sprite, icon-name, icon-type, or missing-icon troubleshooting tasks.
---

# ZCorvus Icons

## Core Workflow

Help the user consume ZCorvus Icons in their app:

1. Inspect the app's `package.json` and existing `@zcorvus/icons*` imports.
2. Identify the rendering target: React, raw SVG string, Web Component/custom element, picker/search UI, or CDN/static HTML.
3. Choose the narrowest public API that satisfies the use case.
4. Validate names and variants through package exports, generated name arrays, or TypeScript types instead of inventing icon names.

Read `references/public-api.md` when examples, migration mappings, or API details are needed.

For a quick app diagnostic, run:

```bash
node scripts/inspect-zcorvus-icons.mjs <project-dir>
```

## API Choice

Prefer APIs in this order, from smallest to most ergonomic:

1. Fixed React icon: import the individual component from `@zcorvus/icons-react` or its direct subpath.
2. Fixed raw SVG: import a string from `@zcorvus/icons/svg` or `@zcorvus/icons/svg/<icon-file>`.
3. Dynamic icon name with known pack and variant: use a pack wrapper such as `ZMina` from `@zcorvus/icons-react/packs`, or a getter from `@zcorvus/icons/getters/<pack>`.
4. Dynamic but bounded registry: use `createZIcon` or `createZIconElement` with only the needed icons or selected `packs-data` maps.
5. Dynamic pack and dynamic name: use `ZIcon` or global `<z-icon>` only when convenience matters more than bundle size.
6. Many repeated non-React icons in plain HTML/CDN: prefer `@zcorvus/icons-web/register-*-sprite` so the sprite is injected inline.
7. Many repeated non-React icons with same-origin static assets: use `@zcorvus/icons-web/register-*-external` with `sprite-url` so the browser can cache the sprite file separately.

Do not replace fixed icon imports with `ZIcon` unless the pack/name are truly dynamic.

## Naming Contract

Packs: `core`, `neo`, `mina`, `bru`, `lan`.

Default variants:

| Pack | Default variant | Other public variants |
| --- | --- | --- |
| `core` | `regular` | `regular-duo`, `solid` |
| `neo` | `regular` | `regular-duo`, `solid` |
| `mina` | `light` | `solid` |
| `bru` | `solid` | none |
| `lan` | `light` | `thin`, `regular`, `solid` |

Component names are `{Pack}{IconName}` for the pack default variant and `{Pack}{IconName}{Variant}` for non-default variants.

Direct subpaths are kebab-case: `mina-check`, `mina-check-solid`, `neo-sun-regular-duo`, `bru-github`.

Use type-only imports from `@zcorvus/icons/types` when only TypeScript types are needed.

## Accessibility And Styling

Icons use `currentColor`; prefer CSS classes such as `text-green-500`, or the `color` prop/attribute when appropriate.

Use `aria-hidden="true"` for decorative icons. For meaningful standalone icons, use `role="img"` and `aria-label`. For icon-only buttons, put the accessible label on the button and keep the icon decorative.

## Consumer Verification

After changing icon imports in an app, run the app's normal TypeScript/build check.

If import resolution is unclear, run the diagnostic script and interpret failures by dependency:

- Missing `@zcorvus/icons-web` is expected in React-only apps.
- Missing core getters can mean the installed package version is older than the docs or examples being used.
- Missing `register-*-external` can mean the installed `@zcorvus/icons-web` version is older than the external sprite API.
- A failed direct icon subpath usually means the icon name, pack, or variant suffix is wrong.
