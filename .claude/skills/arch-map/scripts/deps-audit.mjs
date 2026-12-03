// deps-audit.sh 본체 — package.json 직접 의존마다 설치 버전 · 라이선스, 그리고 npm audit 취약점 수를 찍는다.
import fs from 'node:fs';
import path from 'node:path';

const [root, auditFile] = process.argv.slice(2);
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const rows = [];
for (const [kind, deps] of [['dependencies', pkg.dependencies ?? {}], ['devDependencies', pkg.devDependencies ?? {}]]) {
  for (const name of Object.keys(deps).sort()) {
    const file = path.join(root, 'node_modules', name, 'package.json');
    let version = '(설치 안 됨)';
    let license = '(알 수 없음)';
    if (fs.existsSync(file)) {
      const p = JSON.parse(fs.readFileSync(file, 'utf8'));
      version = p.version ?? version;
      license = typeof p.license === 'string' ? p.license : (p.license?.type ?? license);
    }
    rows.push([name, deps[name], version, license, kind]);
  }
}

const out = [];
out.push(`외부 의존성 (package.json 직접 의존 ${rows.length}개)`);
out.push('| 패키지 | 범위 | 설치 버전 | 라이선스 | 구분 |');
out.push('|---|---|---|---|---|');
rows.forEach((r) => out.push(`| ${r.join(' | ')} |`));

out.push('');
const licenses = {};
rows.forEach((r) => (licenses[r[3]] = (licenses[r[3]] ?? 0) + 1));
out.push(`라이선스 집계: ${Object.keys(licenses).sort().map((l) => `${l} ${licenses[l]}`).join(' · ')}`);

let audit = null;
try {
  audit = JSON.parse(fs.readFileSync(auditFile, 'utf8'));
} catch {
  audit = null;
}
const v = audit?.metadata?.vulnerabilities;
if (v) {
  out.push(`취약점 (npm audit): 총 ${v.total} — critical ${v.critical} · high ${v.high} · moderate ${v.moderate} · low ${v.low} · info ${v.info}`);
  for (const [name, item] of Object.entries(audit.vulnerabilities ?? {}).sort()) {
    out.push(`- ${name} (${item.severity}) ${item.range ?? ''}`.trimEnd());
  }
} else {
  out.push('취약점 (npm audit): 조회 실패 — 레지스트리에 접속하지 못했거나 npm install 을 하지 않았다');
}
console.log(out.join('\n'));
