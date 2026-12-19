#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const FIXED_URL = 'https://pos-software-production-2ea4918b.up.railway.app';
const root = path.resolve(__dirname, '..');

function assert(cond, msg) {
  if (!cond) {
    console.error('[FAIL]', msg);
    process.exit(1);
  }
  console.log('[PASS]', msg);
}

// 1. Verify web/index.html and parity across all platforms
const webHtml = fs.readFileSync(path.join(root, 'web', 'index.html'), 'utf8');
assert(webHtml.includes(FIXED_URL), 'web/index.html contains fixed Railway server URL');
assert(!webHtml.includes('your-app.' + 'up.railway.app'), 'web/index.html has no leftover placeholder URLs');
assert(webHtml.includes('window.iOSBridge'), 'web/index.html supports window.iOSBridge');
assert(webHtml.includes('window.AndroidBridge'), 'web/index.html supports window.AndroidBridge');
assert(webHtml.includes('window.ElectronBridge'), 'web/index.html supports window.ElectronBridge');
assert(webHtml.includes('_SuperAdminPortal'), 'web/index.html includes unified Super Admin portal');

// Parse every inline <script> block using Node's V8 compiler
const scriptRegex = /<script>([\s\S]*?)<\/script>/g;
let match;
let scriptCount = 0;
while ((match = scriptRegex.exec(webHtml)) !== null) {
  scriptCount++;
  new vm.Script(match[1], { filename: `index.html#script-${scriptCount}` });
}
assert(scriptCount >= 3, `All ${scriptCount} inline JS bundles parsed cleanly in V8`);

for (const rel of [
  'android/app/src/main/assets/index.html',
  'ios/www/index.html',
  'desktop-electron/app/index.html',
  'server/public/app.html'
]) {
  const copy = fs.readFileSync(path.join(root, rel), 'utf8');
  assert(copy === webHtml, `Exact HTML parity verified for ${rel}`);
}

// 2. Verify Android & iOS native files reference fixed server URL
const kt = fs.readFileSync(path.join(root, 'android/app/src/main/java/kw/postracker/MainActivity.kt'), 'utf8');
assert(kt.includes(FIXED_URL), 'Android MainActivity.kt has fixed Railway server URL');

const swift = fs.readFileSync(path.join(root, 'ios/Sources/WebViewController.swift'), 'utf8');
assert(swift.includes(FIXED_URL), 'iOS WebViewController.swift has fixed Railway server URL');

const serverJs = fs.readFileSync(path.join(root, 'server/index.js'), 'utf8');
assert(serverJs.includes(FIXED_URL), 'Server index.js has fixed Railway server URL');

const electronMain = fs.readFileSync(path.join(root, 'desktop-electron/electron/main.js'), 'utf8');
assert(electronMain.includes(FIXED_URL), 'Electron main.js has fixed Railway server URL');

// 3. Validate JSON files
for (const rel of [
  'server/package.json',
  'desktop-electron/package.json',
  'ios/Assets.xcassets/Contents.json',
  'ios/Assets.xcassets/AppIcon.appiconset/Contents.json',
  'ios/Assets.xcassets/LaunchBackground.colorset/Contents.json'
]) {
  JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
  assert(true, `Valid JSON: ${rel}`);
}

console.log('\nALL CHECKS PASSED SUCCESSFULLY.');
