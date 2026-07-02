#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const projectDir = path.resolve(process.argv[2] ?? process.cwd());
const packageJsonPath = path.join(projectDir, 'package.json');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function collectDeps(packageJson) {
  return {
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
    ...packageJson.peerDependencies,
  };
}

function resolveSubpaths(projectDir, subpaths) {
  const code = `
const subpaths = JSON.parse(process.env.ZCORVUS_SUBPATHS);
const results = [];
for (const subpath of subpaths) {
  try {
    const resolved = await import.meta.resolve(subpath);
    results.push({ subpath, ok: true, resolved });
  } catch (error) {
    results.push({ subpath, ok: false, error: error.code ?? error.message });
  }
}
console.log(JSON.stringify(results));
`;

  const output = execFileSync(process.execPath, ['--input-type=module', '-e', code], {
    cwd: projectDir,
    encoding: 'utf8',
    timeout: 30000,
    env: {
      ...process.env,
      ZCORVUS_SUBPATHS: JSON.stringify(subpaths),
    },
  });

  return JSON.parse(output);
}

if (!fs.existsSync(packageJsonPath)) {
  console.error(`No package.json found at ${packageJsonPath}`);
  process.exit(1);
}

const packageJson = readJson(packageJsonPath);
const deps = collectDeps(packageJson);
const zcorvusDeps = Object.fromEntries(
  Object.entries(deps).filter(([name]) => name.startsWith('@zcorvus/icons'))
);
const installedPackages = new Set(Object.keys(zcorvusDeps));

console.log(`Project: ${projectDir}`);
console.log(`Package: ${packageJson.name ?? '(unnamed)'}`);
console.log('ZCorvus dependencies:');

if (Object.keys(zcorvusDeps).length === 0) {
  console.log('  none');
} else {
  for (const [name, version] of Object.entries(zcorvusDeps)) {
    console.log(`  ${name}: ${version}`);
  }
}

const checks = [
  { subpath: '@zcorvus/icons', packageName: '@zcorvus/icons' },
  { subpath: '@zcorvus/icons/svg', packageName: '@zcorvus/icons' },
  { subpath: '@zcorvus/icons/svg/mina-check', packageName: '@zcorvus/icons' },
  { subpath: '@zcorvus/icons/names', packageName: '@zcorvus/icons' },
  { subpath: '@zcorvus/icons/getters/mina', packageName: '@zcorvus/icons', note: 'requires a package version with getter subpaths' },
  { subpath: '@zcorvus/icons/types', packageName: '@zcorvus/icons' },
  { subpath: '@zcorvus/icons-react', packageName: '@zcorvus/icons-react' },
  { subpath: '@zcorvus/icons-react/mina-check', packageName: '@zcorvus/icons-react' },
  { subpath: '@zcorvus/icons-react/packs', packageName: '@zcorvus/icons-react' },
  { subpath: '@zcorvus/icons-react/packs-data/mina', packageName: '@zcorvus/icons-react' },
  { subpath: '@zcorvus/icons-react/create', packageName: '@zcorvus/icons-react' },
  { subpath: '@zcorvus/icons-web', packageName: '@zcorvus/icons-web', optional: true },
  { subpath: '@zcorvus/icons-web/create', packageName: '@zcorvus/icons-web', optional: true },
  { subpath: '@zcorvus/icons-web/register-mina', packageName: '@zcorvus/icons-web', optional: true },
  { subpath: '@zcorvus/icons-web/register-mina-sprite', packageName: '@zcorvus/icons-web', optional: true },
  { subpath: '@zcorvus/icons-web/register-mina-external', packageName: '@zcorvus/icons-web', optional: true, note: 'requires a package version with external sprite entries' },
];

console.log('Subpath resolution:');
for (const result of resolveSubpaths(projectDir, checks.map((check) => check.subpath))) {
  const check = checks.find((item) => item.subpath === result.subpath);
  const isPackageInstalled = installedPackages.has(check.packageName);

  if (!isPackageInstalled && check.optional) {
    console.log(`  skip ${result.subpath} (${check.packageName} not installed)`);
    continue;
  }

  if (result.ok) {
    console.log(`  ok   ${result.subpath}`);
  } else {
    const note = check.note ? `; ${check.note}` : '';
    console.log(`  fail ${result.subpath} (${result.error}${note})`);
  }
}
