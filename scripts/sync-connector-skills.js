#!/usr/bin/env node

const { copyFileSync, mkdirSync } = require('node:fs');
const { dirname, join } = require('node:path');

const rootDir = join(__dirname, '..');
const source = join(rootDir, 'skills/cnb-api/SKILL.md');
const targets = [
  join(rootDir, 'codebuddy-connector-woa/skills/SKILL.md'),
  join(rootDir, 'codebuddy-connector-saas/skills/SKILL.md'),
];

for (const target of targets) {
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(source, target);
  console.log(`Copied ${source} -> ${target}`);
}
