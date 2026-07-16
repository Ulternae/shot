# Feature Architecture

Always review this guide before adding or moving code under `src/features`.

## Domain Structure

Features are organized by domain and functional subdomain, not by route name or technical type alone.

Use this shape when a domain has more than one meaningful workflow:

```txt
src/features/<domain>/
  <subdomain>/
    actions/
    components/
    queries/
    schemas/
    types/
  shared/
    lib/
```

Only create folders that the subdomain actually needs.

## Rules

- Keep `src/app/[locale]/...` thin: pages compose UI and call domain queries, but business logic lives in `src/features`.
- Name subdomains by capability, not route segments. Use `create-organization`, not `organization-new`.
- Put code in `shared` only when at least two subdomains use it.
- Do not create broad `components`, `actions`, or `queries` folders at the domain root once the domain has clear subdomains.
- Keep reusable UI primitives in `src/components/ui`; keep cross-domain product components in `src/components/common`.

## Operation Granularity

Keep an operation as a direct file under `actions` or `queries` while it has a
single implementation file:

```txt
history/
  actions/
    get-capture-history-detail.server.ts
  queries/
    get-capture-history.ts
```

Create a folder named after the operation when it owns two or more cohesive
files, such as a server implementation, schema, mapper, types, or tests:

```txt
capture/
  actions/
    request-capture-upload/
      request-capture-upload.schema.ts
      request-capture-upload.server.ts
```

When a flat operation grows, move all of its operation-specific files into its
folder in the same change. Keep schemas or types at the subdomain level only
when multiple operations reuse them.

## Access Resolution

A feature-local, read-only access resolver may live under `queries` when it
only prepares the authorization scope used by that subdomain's queries and
actions. Name it explicitly, for example `get-capture-history-access.ts`, and
keep it server-only.

Create a dedicated `access` folder when access control grows into multiple
policies or supporting files. Move access code to the domain's `shared` area
only when at least two subdomains consume the same policy.

## Generated UI Artifacts

Keep generated UI artifacts inside the subdomain that owns them. For Boneyard
skeletons, use the following feature-local folders:

```txt
history/
  bones/       # Versioned JSON consumed at runtime
  boneyard/    # Development-only fixture data and measurement components
```

Import bone JSON directly with `initialBones`; do not register feature bones in
the root layout. Keep fixture routes thin and development-only under
`src/app/[locale]/boneyard/<feature>`. Regenerate and commit bones whenever a
layout, fixture, breakpoint, or typography change affects their measurements.

## Examples

```txt
src/features/settings/
  settings/
  general/
  security/

src/features/organizations/
  organizations/
  create-organization/
  organization-detail/
  shared/
```
