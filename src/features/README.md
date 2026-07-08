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
