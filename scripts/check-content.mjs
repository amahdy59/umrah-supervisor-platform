import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const register = JSON.parse(readFileSync(resolve(root, 'content/review-register.json'), 'utf8'));
const today = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
const failures = [];
const warnings = [];
const daysBetween = (a, b) => (Date.parse(b) - Date.parse(a)) / 86400000;
const ids = new Set();
for (const review of register.reviews) {
  if (ids.has(review.id)) failures.push(`Duplicate review ID: ${review.id}`);
  ids.add(review.id);
  if (!review.owner || !review.scope || !review.files.length) failures.push(`Incomplete owner or scope: ${review.id}`);
  if (![review.reviewedOn, review.dueOn].every(date => /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)))) failures.push(`Invalid review dates: ${review.id}`);
  const limit = review.id === 'religious-sources' ? register.policy.maximumReligiousLinkReviewDays : review.id === 'visitor-prices' ? register.policy.maximumPriceReviewDays : register.policy.maximumServiceReviewDays;
  if (daysBetween(review.reviewedOn, review.dueOn) <= 0 || daysBetween(review.reviewedOn, review.dueOn) > limit) failures.push(`Review window exceeds policy: ${review.id}`);
  if (review.reviewedOn > today) failures.push(`Future review date: ${review.id}`);
  if (review.dueOn < today) failures.push(`Review overdue: ${review.id} (${review.dueOn})`);
  else if (daysBetween(today, review.dueOn) <= 7) warnings.push(`Review due soon: ${review.id} (${review.dueOn})`);
  for (const file of review.files) if (!existsSync(resolve(root, file))) failures.push(`Missing registered source: ${file}`);
  console.log(`${review.id}: owner=${review.owner}; reviewed=${review.reviewedOn}; next=${review.dueOn}`);
}
const essentials = readFileSync(resolve(root, 'src/guidance/everyday-essentials.ts'), 'utf8');
for (const match of essentials.matchAll(/validUntil: '([\d-]+)'/g)) {
  if (match[1] < today) failures.push(`Expired numeric example needs editorial refresh (${match[1]}); the UI hides the quote.`);
}
const urls = [...new Set(['src/guidance/references.ts', 'src/guidance/everyday-essentials.ts'].flatMap(file => [...readFileSync(resolve(root, file), 'utf8').matchAll(/https:\/\/[^'"\s<>]+/g)].map(match => match[0])))];
const links = [];
if (process.argv.includes('--links')) {
  for (let offset = 0; offset < urls.length; offset += 4) {
    await Promise.all(urls.slice(offset, offset + 4).map(async url => {
      try {
        const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'UmrahSourceReview/1.0' } });
        const status = response.status;
        await response.body?.cancel();
        const result = { url, status, checkedAt: new Date().toISOString(), result: status >= 200 && status < 400 ? 'reachable; content still requires reading' : status === 404 || status === 410 ? 'broken' : 'manual browser verification required' };
        links.push(result);
        if (result.result === 'broken') failures.push(`Broken reference (${status}): ${url}`);
        else if (status >= 400) warnings.push(`HTTP ${status}; manual check needed: ${url}`);
      } catch (error) {
        links.push({ url, result: 'manual browser verification required', reason: error.name });
        warnings.push(`Could not probe source; manual check needed: ${url}`);
      }
    }));
    console.log(`Source reachability: ${Math.min(offset + 4, urls.length)}/${urls.length}`);
  }
}
const report = { checkedAt: new Date().toISOString(), register, links, failures, warnings };
const directory = resolve(root, 'output/content-review');
mkdirSync(directory, { recursive: true });
writeFileSync(resolve(directory, `${process.argv.includes('--links') ? 'links' : 'policy'}-${today}.json`), JSON.stringify(report, null, 2));
if (!process.argv.includes('--links')) console.log('Reachability not checked in this policy pass; use npm run content:links for HTTP probes.');
for (const warning of warnings) console.warn(`REVIEW ${warning}`);
for (const failure of failures) console.error(`FAIL ${failure}`);
console.log(`${register.reviews.length} review areas; ${failures.length} failures; ${warnings.length} manual-review notes. Human approvals remain as recorded in the register.`);
if (failures.length) process.exitCode = 1;
