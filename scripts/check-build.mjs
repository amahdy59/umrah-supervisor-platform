import { readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const assets = resolve(import.meta.dirname, '../dist/assets');
const exporter = readdirSync(assets).filter((name) => /^excel-exporter-.*\.js$/.test(name));
if (exporter.length !== 1) throw new Error('Expected exactly one lazy Excel export chunk');
const bytes = statSync(resolve(assets, exporter[0])).size;
const budget = 150_000;
if (bytes > budget) throw new Error(`Excel export exceeds the ${budget / 1000} KB budget: ${(bytes / 1000).toFixed(1)} KB`);
console.log(`Excel export: ${(bytes / 1000).toFixed(1)} KB (budget ${budget / 1000} KB).`);
