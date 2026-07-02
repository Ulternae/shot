# ZCorvus Icons Public API

Use this reference when implementing or explaining ZCorvus icon usage in consumer apps.

## Packages

Install only what the target project needs:

```bash
pnpm add @zcorvus/icons
pnpm add @zcorvus/icons-react
pnpm add @zcorvus/icons-web
```

`@zcorvus/icons-react` depends on `@zcorvus/icons`, so install the core package directly only when the app imports raw SVG strings, icon names, sprites, getters, or types.

## Decision Guide

| Scenario | Recommended API |
| --- | --- |
| Fixed icon in React | `import { MinaCheck } from '@zcorvus/icons-react'` |
| Smallest possible React import | `import MinaCheck from '@zcorvus/icons-react/mina-check'` |
| Dynamic name inside one pack | `import { ZMina } from '@zcorvus/icons-react/packs'` |
| Dynamic pack and dynamic name | `import { ZIcon } from '@zcorvus/icons-react'` |
| Dynamic icon limited to a small set | `createZIcon` with a manual registry |
| Raw SVG string | `@zcorvus/icons/svg` or direct SVG subpath |
| HTML without React | `@zcorvus/icons-web/register-*` |
| Many repeated HTML icons via CDN or quick HTML | `@zcorvus/icons-web/register-*-sprite` |
| Many repeated HTML icons with same-origin static files | `@zcorvus/icons-web/register-*-external` plus `sprite-url` |

## Framework-Agnostic Core

Use `@zcorvus/icons` for raw SVG strings, names, types, sprites, and framework-agnostic helpers.

```ts
import { MinaCheck } from '@zcorvus/icons/svg';
import MinaCheckSvg from '@zcorvus/icons/svg/mina-check';
import { minaIconNames } from '@zcorvus/icons/names';
import { getMinaSvg } from '@zcorvus/icons/getters/mina';
import { getIconSvg } from '@zcorvus/icons';
import type { MinaIconName, IconPack, IconVariant } from '@zcorvus/icons/types';
```

Bundle guidance:

- Direct SVG subpath: smallest, one SVG.
- Pack getter such as `getMinaSvg`: loads that pack/default-variant map.
- Variant getter such as `getMinaSolidSvg`: loads that pack/variant map.
- Root `getIconSvg`: convenient, but can load all supported packs.

Use name arrays for selectors, icon explorers, autocomplete, validation, and search:

```ts
import { coreIconNames, neoIconNames, minaIconNames, bruIconNames, lanIconNames } from '@zcorvus/icons/names';
```

## React

Use `@zcorvus/icons-react` for React components. Individual icons are the default recommendation:

```tsx
import { MinaCheck, MinaCheckSolid } from '@zcorvus/icons-react';

export function StatusIcon() {
  return (
    <>
      <MinaCheck className="size-4" aria-hidden="true" />
      <MinaCheckSolid size={16} />
    </>
  );
}
```

Direct subpath imports are also valid and explicit:

```tsx
import MinaCheck from '@zcorvus/icons-react/mina-check';
import MinaCheckSolid from '@zcorvus/icons-react/mina-check-solid';
import BruGithub from '@zcorvus/icons-react/bru-github';
```

Use pack wrappers when the icon name is dynamic but the pack and variant are known:

```tsx
import { ZCore, ZMina, ZMinaSolid, ZNeo, ZBru, ZLan } from '@zcorvus/icons-react/packs';

<ZMina name="search" />
<ZMinaSolid name="search" />
<ZCore name="sun" />
<ZBru name="github" />
```

Use `ZIcon` only when both pack and name are dynamic:

```tsx
import { ZIcon } from '@zcorvus/icons-react';

<ZIcon type="mina" name="search" variant="solid" />
<ZIcon type="bru" name="github" />
```

Use `createZIcon` when the dynamic surface is bounded:

```tsx
import { createZIcon } from '@zcorvus/icons-react/create';
import { MinaSearch, MinaCheck, CoreSun } from '@zcorvus/icons-react';

export const AppIcon = createZIcon({
  mina: { light: { search: MinaSearch, check: MinaCheck } },
  core: { regular: { sun: CoreSun } },
});
```

For convenience, generated `packs-data` maps are available, but each map brings every icon in that pack/variant:

```tsx
import { createZIcon } from '@zcorvus/icons-react/create';
import { minaIcons, minaIconsSolid, coreIcons, bruIcons } from '@zcorvus/icons-react/packs-data';

const AppIcon = createZIcon(
  {
    mina: { light: minaIcons, solid: minaIconsSolid },
    core: { regular: coreIcons },
    bru: { solid: bruIcons },
  },
  {
    defaultVariants: { mina: 'light', core: 'regular', bru: 'solid' },
  }
);
```

Fallback options:

```tsx
const AppIcon = createZIcon(registry, {
  defaultVariant: 'light',
  fallbackVariant: 'light',
  fallbackPack: 'core',
  fallbackIcon: CoreAnchor,
  missing: 'warn', // null | warn | error
});
```

## Web Components

Use `@zcorvus/icons-web` for HTML without React.

Global dynamic registration:

```ts
import '@zcorvus/icons-web/register';
```

```html
<z-icon type="mina" name="search"></z-icon>
<z-icon type="mina" name="search" variant="solid"></z-icon>
```

Per-pack registration avoids unrelated packs:

```ts
import '@zcorvus/icons-web/register-mina';
import '@zcorvus/icons-web/register-mina-solid';
import '@zcorvus/icons-web/register-bru';
```

```html
<z-mina name="search"></z-mina>
<z-mina-solid name="search"></z-mina-solid>
<z-bru name="github"></z-bru>
```

Sprite elements are best for many repeated icons:

```ts
import '@zcorvus/icons-web/register-mina-sprite';
```

```html
<z-mina-sprite name="search" size="24"></z-mina-sprite>
```

Use inline sprite entries for plain HTML, CDN usage, and quick demos:

```html
<script type="module">
  import "https://esm.sh/@zcorvus/icons-web@0.1.10/dist/register-mina-sprite.js";
</script>

<z-mina-sprite name="search" size="48" aria-hidden="true"></z-mina-sprite>
```

The `register-*-sprite` entrypoints inject a hidden SVG sprite into the page. Each icon renders a lightweight `<use>` reference instead of repeating the full SVG, and no extra static file is required.

Use external sprite entries when the app can serve the SVG sprite from the same origin:

```html
<script type="module">
  import "https://esm.sh/@zcorvus/icons-web@0.1.10/dist/register-mina-external.js";
</script>

<z-mina-external
  name="search"
  size="48"
  sprite-url="./sprites/mina.svg"
  aria-hidden="true"
></z-mina-external>
```

This renders a reference equivalent to:

```html
<use href="./sprites/mina.svg#mina-search"></use>
```

Recommended same-origin structure:

```txt
project/
  index.html
  sprites/
    mina.svg
```

Use `register-*-sprite` for CDN or simple HTML. Use `register-*-external` when the project controls static file hosting and wants the browser to cache the sprite separately.

Supported attributes: `type`, `name`, `variant`, `size`, `color`, `svg-class`, `aria-hidden`, `aria-label`, `role`.

External sprite elements also use `sprite-url`.

For CDN usage, prefer the web sprite entries because external `<use>` references are often blocked cross-origin by browsers.

## Accessibility And Styling

Icons inherit `currentColor`, so color normally comes from CSS:

```tsx
<MinaCheck className="size-4 text-green-500" aria-hidden="true" />
```

```html
<z-mina name="check" size="16" color="currentColor" aria-hidden="true"></z-mina>
```

Use `aria-hidden="true"` for decorative icons. For meaningful standalone icons, use `role="img"` and `aria-label`. For icon-only buttons, put the label on the button:

```tsx
<button aria-label="Search">
  <MinaSearch aria-hidden="true" className="size-4" />
</button>
```

## Migration

Replace old `@zcorvus/z-icons` imports with public package entrypoints:

| Old import | New import |
| --- | --- |
| `@zcorvus/z-icons/react/icons` | `@zcorvus/icons-react` |
| `@zcorvus/z-icons/react/icons/mina-check` | `@zcorvus/icons-react/mina-check` |
| `@zcorvus/z-icons/react/mina` | `@zcorvus/icons-react/packs` |
| `@zcorvus/z-icons/icons` | `@zcorvus/icons/svg`, `@zcorvus/icons/names`, `@zcorvus/icons/types` |
| `<z-icon>` from `@zcorvus/z-icons` | `@zcorvus/icons-web/register` |
