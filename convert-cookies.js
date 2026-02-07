#!/usr/bin/env node
// Convert Netscape cookie file ke JSON Puppeteer
const fs = require('fs');

const input = process.argv[2] || 'cookies-grok-com.txt';
const output = process.argv[3] || 'cookies.json';

const content = fs.readFileSync(input, 'utf-8');
const cookies = [];

content.split('\n').forEach(line => {
  if (!line || line.startsWith('#')) return;
  const parts = line.split('\t');
  if (parts.length >= 7) {
    const [domain, , path, secure, expires, name, value] = parts;
    cookies.push({
      name: name.trim(),
      value: value.trim(),
      domain: domain.trim(),
      path: path.trim(),
      secure: secure.toUpperCase() === 'TRUE',
      httpOnly: false,
      expires: parseFloat(expires) > 0 ? parseFloat(expires) : -1
    });
  }
});

fs.writeFileSync(output, JSON.stringify(cookies, null, 2));
console.log(`Converted ${cookies.length} cookies -> ${output}`);
