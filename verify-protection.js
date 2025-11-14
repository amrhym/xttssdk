#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔒 XTTS SDK Protection Verification\n');

const distPath = path.join(__dirname, 'dist');

if (!fs.existsSync(distPath)) {
  console.log('❌ dist/ folder not found. Run "npm run build" first.');
  process.exit(1);
}

const jsFiles = fs.readdirSync(distPath).filter(f => f.endsWith('.js'));

if (jsFiles.length === 0) {
  console.log('❌ No JavaScript files found in dist/');
  process.exit(1);
}

console.log(`Found ${jsFiles.length} compiled files\n`);

// Sensitive strings that should NOT appear in plain text
const sensitiveStrings = [
  'minimax',
  'api.minimax.io',
  'moss_audio',
  '1956865123826016482',
  'speech-2.5-turbo',
  'wss://api',
  't2a_v2',
  'Bearer'
];

let foundIssues = 0;
let totalChecks = 0;

jsFiles.forEach(file => {
  const filePath = path.join(distPath, file);
  const content = fs.readFileSync(filePath, 'utf8');

  console.log(`Checking ${file}...`);

  sensitiveStrings.forEach(str => {
    totalChecks++;
    const found = content.toLowerCase().includes(str.toLowerCase());

    if (found) {
      console.log(`  ⚠️  Found "${str}" in plain text!`);
      foundIssues++;
    }
  });
});

console.log('\n' + '='.repeat(50));
console.log(`Total checks: ${totalChecks}`);
console.log(`Issues found: ${foundIssues}`);

if (foundIssues === 0) {
  console.log('\n✅ EXCELLENT! No sensitive strings found in plain text.');
  console.log('✅ Protection verification PASSED');
} else {
  console.log(`\n⚠️  WARNING: ${foundIssues} potential exposure(s) detected`);
  console.log('Consider additional obfuscation or encoding');
}

// Check for obfuscation indicators
console.log('\n' + '='.repeat(50));
console.log('Obfuscation Quality Indicators:\n');

const firstFile = path.join(distPath, jsFiles[0]);
const firstContent = fs.readFileSync(firstFile, 'utf8');

const indicators = {
  'Compact code (no whitespace)': firstContent.length < (firstContent.split('\n').length * 50),
  'Unicode escapes present': /\\x[0-9a-f]{2}/i.test(firstContent),
  'Mangled identifiers': /\b_0x[0-9a-f]+/i.test(firstContent) || /\b[a-z]{1,2}\d+[a-z]+\b/i.test(firstContent),
  'String array detected': /_0x[0-9a-f]+\s*=\s*\[/.test(firstContent),
  'Self-defending code': /debugger/i.test(firstContent)
};

Object.entries(indicators).forEach(([name, present]) => {
  console.log(`  ${present ? '✅' : '❌'} ${name}`);
});

console.log('\n' + '='.repeat(50));
console.log('File size comparison:\n');

jsFiles.forEach(file => {
  const size = fs.statSync(path.join(distPath, file)).size;
  console.log(`  ${file}: ${(size / 1024).toFixed(2)} KB`);
});

console.log('\n🔒 Protection verification complete!\n');
