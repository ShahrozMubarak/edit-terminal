#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const SKILLS_ROOT = path.resolve(process.cwd(), '.agents/skills');

const SUSPICIOUS_PATTERNS = [
  { label: 'sudo invocation', regex: /\bsudo\s+/i },
  { label: 'curl piped to shell', regex: /\bcurl\b[^\n|]*\|\s*(?:ba)?sh\b/i },
  { label: 'wget piped to shell', regex: /\bwget\b[^\n|]*\|\s*(?:ba)?sh\b/i },
  { label: 'destructive root rm', regex: /\brm\s+-rf\s+\/(?:\s|$)/ },
];

const SECRET_PATTERNS = [
  { label: 'OpenAI-like key', regex: /\bsk-[A-Za-z0-9]{24,}\b/ },
  { label: 'Google API key', regex: /\bAIza[0-9A-Za-z\-_]{30,}\b/ },
  { label: 'GitHub PAT', regex: /\bghp_[A-Za-z0-9]{30,}\b/ },
  { label: 'AWS access key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
];

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const block = match[1];
  const lines = block.split(/\r?\n/);
  const data = {};
  let currentKey = null;
  let multiline = false;
  let buffer = [];

  for (const line of lines) {
    const keyMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (keyMatch && !line.startsWith(' ') && !line.startsWith('\t')) {
      if (currentKey && multiline) {
        data[currentKey] = buffer.join(' ').trim();
      }
      currentKey = keyMatch[1];
      const val = keyMatch[2].trim();
      if (val === '>-' || val === '|' || val === '>') {
        multiline = true;
        buffer = [];
      } else {
        multiline = false;
        data[currentKey] = val.replace(/^['"]|['"]$/g, '');
      }
    } else if (currentKey && multiline) {
      buffer.push(line.trim());
    }
  }
  if (currentKey && multiline) {
    data[currentKey] = buffer.join(' ').trim();
  }
  data._isUpstream = /github-repo:/.test(block);
  return data;
}

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

function checkRelativeLinks(filePath, skillDir, failures) {
  const content = fs.readFileSync(filePath, 'utf8');
  const linkRegex = /\[[^\]]+\]\(([^)]+)\)/g;
  // Strip fenced code blocks before checking links
  const stripped = content.replace(/```[\s\S]*?```/g, '');
  let match;
  while ((match = linkRegex.exec(stripped)) !== null) {
    const rawTarget = match[1].trim();
    if (
      !rawTarget ||
      rawTarget.startsWith('http://') ||
      rawTarget.startsWith('https://') ||
      rawTarget.startsWith('#') ||
      rawTarget.startsWith('mailto:')
    ) {
      continue;
    }
    const targetNoAnchor = rawTarget.split('#')[0];
    if (!targetNoAnchor) continue;
    const resolved = path.resolve(path.dirname(filePath), targetNoAnchor);
    if (!fs.existsSync(resolved)) {
      failures.push(
        `Broken relative link "${rawTarget}" in ${path.relative(skillDir, filePath)}`
      );
    }
  }
}

function main() {
  if (!fs.existsSync(SKILLS_ROOT)) {
    console.error(`Skills directory not found: ${SKILLS_ROOT}`);
    process.exit(1);
  }

  const dirs = fs
    .readdirSync(SKILLS_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  if (dirs.length === 0) {
    console.error('No skills found in .agents/skills');
    process.exit(1);
  }

  // Check discovery from both entry points, including links after a merge.
  const routingErrors = [];
  for (const file of ['AGENTS.md', 'docs/SKILLS_REGISTRY.md']) {
    const entry = path.resolve(file);
    checkRelativeLinks(entry, process.cwd(), routingErrors);
    const contents = fs.readFileSync(entry, 'utf8');
    const routes = new Set(
      [...contents.matchAll(/\]\((?:\.\.\/)?\.agents\/skills\/([a-z0-9-]+)\/SKILL\.md\)/g)]
        .map((match) => match[1])
    );
    for (const dir of dirs) {
      if (!routes.has(dir)) routingErrors.push(`${file} has no route to ${dir}`);
    }
  }
  for (const message of routingErrors) console.error('[FAIL]', message);
  let hasFailure = routingErrors.length > 0;
  const rows = [];

  for (const dirName of dirs) {
    const skillDir = path.join(SKILLS_ROOT, dirName);
    const skillMdPath = path.join(skillDir, 'SKILL.md');
    const failures = [];
    const warnings = [];

    let isUpstream = false;
    if (!fs.existsSync(skillMdPath)) {
      failures.push('Missing SKILL.md');
    } else {
      const md = fs.readFileSync(skillMdPath, 'utf8');
      const fm = parseFrontmatter(md);
      if (!fm) {
        failures.push('Missing or malformed YAML frontmatter');
      } else {
        isUpstream = Boolean(fm._isUpstream);
        if (!fm.name) {
          failures.push('Frontmatter missing "name"');
        } else {
          if (fm.name !== dirName) {
            const msg = `Frontmatter name "${fm.name}" !== folder "${dirName}"`;
            if (isUpstream) {
              warnings.push(msg);
            } else {
              failures.push(msg);
            }
          }
          if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(fm.name)) {
            failures.push(`Invalid skill name format: "${fm.name}"`);
          }
        }
        if (!fm.description || fm.description.length < 20) {
          failures.push('Frontmatter "description" missing or too short (<20 chars)');
        }
      }
    }

    const files = walkFiles(skillDir);
    let executableCount = 0;

    for (const file of files) {
      if (path.basename(file) === 'SKILL.md' && file !== skillMdPath) {
        failures.push(`Nested skill entry: ${path.relative(skillDir, file)}`);
      }
      const stat = fs.statSync(file);
      if ((stat.mode & 0o111) !== 0) {
        executableCount++;
        warnings.push(`Executable file: ${path.relative(skillDir, file)}`);
      }
      const ext = path.extname(file).toLowerCase();
      if (['.md', '.txt', '.ts', '.tsx', '.js', '.mjs', '.cjs', '.sh', '.py', '.json', '.yaml', '.yml'].includes(ext)) {
        const text = fs.readFileSync(file, 'utf8');
        if (ext === '.md') {
          checkRelativeLinks(file, skillDir, isUpstream ? warnings : failures);
        }
        for (const p of SUSPICIOUS_PATTERNS) {
          if (p.regex.test(text)) {
            failures.push(`${p.label} in ${path.relative(skillDir, file)}`);
          }
        }
        for (const p of SECRET_PATTERNS) {
          if (p.regex.test(text)) {
            failures.push(`Possible secret (${p.label}) in ${path.relative(skillDir, file)}`);
          }
        }
      }
    }

    if (failures.length > 0) hasFailure = true;
    rows.push({
      skill: dirName,
      files: files.length,
      exec: executableCount,
      status: failures.length > 0 ? 'FAIL' : warnings.length > 0 ? 'WARN' : 'PASS',
      details: [...failures, ...warnings],
    });
  }

  console.log(`Validated ${rows.length} skills in .agents/skills:\n`);
  for (const r of rows) {
    console.log(
      `[${r.status}] ${r.skill.padEnd(34)} files=${String(r.files).padStart(3)} exec=${r.exec}${
        r.details.length ? ' -> ' + r.details.join('; ') : ''
      }`
    );
  }

  if (hasFailure) {
    console.error('\nSkill validation FAILED.');
    process.exit(1);
  }
  console.log('\nAll skills passed validation.');
}

main();
