// Builds the paper's Table 1, Table 2 and Figure 2 from the scan and keyboard-check CSVs.
// Usage: npm run tables. Reads results/*.csv, writes results/table1.csv, table2.csv, figure2.svg.
import { readFileSync, writeFileSync } from 'node:fs'

const VERSIONS = ['plain', 'mui', 'accessible']
const COLORS = { plain: '#2a78d6', mui: '#eb6834', accessible: '#1baf7a' }
const CHECKS = ['K1', 'K2', 'K3', 'K4', 'K5']

// Simple CSV: the last column (rule_ids, notes) may hold commas, so it takes the rest of the line.
const read = (file) => {
  const [head, ...lines] = readFileSync(`results/${file}`, 'utf8').trim().split(/\r?\n/)
  const cols = head.split(',')
  return lines.map((line) => {
    const parts = line.split(',')
    const row = Object.fromEntries(cols.slice(0, -1).map((c, i) => [c, parts[i]]))
    row[cols.at(-1)] = parts.slice(cols.length - 1).join(',')
    return row
  })
}
const write = (file, rows) => writeFileSync(`results/${file}`, rows.map((r) => r.join(',')).join('\n') + '\n')

const summary = read('summary.csv')
const byRule = read('by-rule.csv')
const manual = read('manual-checks.csv')
const screens = [...new Set(summary.map((r) => r.screen))].sort()

// Table 1: average failed elements per page and pages with zero failures, per screen and version.
const cell = (rows) => {
  const avg = rows.reduce((s, r) => s + Number(r.elements_failed), 0) / rows.length
  const zero = rows.filter((r) => r.elements_failed === '0').length
  return [avg.toFixed(2), `${zero}/${rows.length}`]
}
const table1 = [['screen', ...VERSIONS.flatMap((v) => [`${v}_avg_elements`, `${v}_zero_fail_pages`])]]
for (const s of [...screens, 'all']) {
  table1.push([s, ...VERSIONS.flatMap((v) => cell(summary.filter((r) => r.version === v && (s === 'all' || r.screen === s))))])
}
write('table1.csv', table1)

// Table 2: every axe rule and keyboard check that failed anywhere, with failing pages per version.
// axe counts cover all 54 pages (18 per version); keyboard counts cover run1 only (6 per version).
const table2 = [['source', 'item', ...VERSIONS.map((v) => `${v}_pages`), 'in_all_three']]
const rules = [...new Set(byRule.map((r) => r.rule_id))].sort()
for (const rule of rules) {
  const counts = VERSIONS.map((v) => summary.filter((r) => r.version === v && r.rule_ids.split(/[;| ]+/).includes(rule)).length)
  table2.push(['axe (of 18)', rule, ...counts, counts.every((c) => c > 0) ? 'yes' : 'no'])
}
for (const k of CHECKS) {
  const counts = VERSIONS.map((v) => manual.filter((r) => r.version === v && r[k] !== 'pass').length)
  if (counts.some((c) => c > 0)) table2.push(['keyboard (of 6)', k, ...counts, counts.every((c) => c > 0) ? 'yes' : 'no'])
}
write('table2.csv', table2)

// Figure 2: failed elements by rule and version, grouped horizontal bars with value labels (print, light).
const W = 640, left = 220, right = 40, barH = 14, gap = 2, groupGap = 22, top = 48
const max = Math.max(1, ...byRule.map((r) => Number(r.elements_failed)))
const scale = (n) => (n / max) * (W - left - right)
let y = top, bars = ''
for (const rule of rules) {
  const groupTop = y
  for (const v of VERSIONS) {
    const n = Number(byRule.find((r) => r.rule_id === rule && r.version === v)?.elements_failed ?? 0)
    const w = scale(n)
    if (n > 0) bars += `<path d="M${left},${y} h${w - 4} a4,4 0 0 1 4,4 v${barH - 8} a4,4 0 0 1 -4,4 h${-(w - 4)} z" fill="${COLORS[v]}"><title>${v}, ${rule}: ${n}</title></path>`
    bars += `<text x="${left + w + 6}" y="${y + barH - 3}" class="val">${n}</text>`
    y += barH + gap
  }
  bars += `<text x="${left - 10}" y="${(groupTop + y - gap) / 2 + 4}" text-anchor="end" class="lab">${rule}</text>`
  y += groupGap
}
const legend = VERSIONS.map((v, i) => `<rect x="${left + i * 120}" y="16" width="12" height="12" rx="2" fill="${COLORS[v]}"/><text x="${left + i * 120 + 18}" y="26" class="lab">${v}</text>`).join('')
const H = y - groupGap + 34
writeFileSync('results/figure2.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">Figure 2. Failed elements by axe rule and prompt version</title>
<desc id="d">${rules.map((r) => `${r}: ${VERSIONS.map((v) => `${v} ${byRule.find((x) => x.rule_id === r && x.version === v)?.elements_failed ?? 0}`).join(', ')}`).join('. ')}. Totals over 18 pages per version.</desc>
<style>text{font-family:Arial,Helvetica,sans-serif;fill:#0b0b0b}.lab{font-size:13px}.val{font-size:12px;fill:#52514e}.axis{font-size:11px;fill:#52514e}</style>
<rect width="100%" height="100%" fill="#ffffff"/>${legend}
<line x1="${left}" y1="${top - 6}" x2="${left}" y2="${y - groupGap}" stroke="#c3c2b7"/>${bars}
<text x="${left}" y="${H - 8}" class="axis">Failed elements, summed over 18 pages per version</text>
</svg>
`)

console.log('Wrote results/table1.csv, results/table2.csv, results/figure2.svg')
