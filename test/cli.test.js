'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DHAKA_COACHING, UK_CONSULTANCY, START_DATE } = require('./fixtures');

const ROOT = path.resolve(__dirname, '..');
const CLI = path.join(ROOT, 'src', 'cli.js');

function runCli(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI, ...args], { cwd: ROOT });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      stderr += chunk;
    });
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('CLI timed out after 30000 ms: ' + args.join(' ')));
    }, 30000);
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (status) => {
      clearTimeout(timer);
      resolve({ status, stdout, stderr });
    });
  });
}

function businessArgs(business) {
  return [
    '--name', business.name,
    '--niche', business.niche,
    '--audience', business.audience,
    '--offer', business.offer,
    '--start-date', START_DATE,
  ];
}

describe('CLI (spawned)', () => {
  it('--help exits 0 and mentions usage', async () => {
    const result = await runCli(['--help']);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /usage/i);
  });

  it('--version exits 0 and prints a version number', async () => {
    const result = await runCli(['--version']);
    assert.equal(result.status, 0);
    assert.match(result.stdout.trim(), /\d+\.\d+\.\d+/);
  });

  it('generates a JSON system with the right shape and a 30-day calendar', async () => {
    const result = await runCli([...businessArgs(DHAKA_COACHING), '--format', 'json']);
    assert.equal(result.status, 0, result.stderr);
    const system = JSON.parse(result.stdout);
    assert.equal(system.business.name, 'Rise Academy');
    assert.equal(system.calendar.length, 30);
    assert.equal(system.pillars.length, 4);
    assert.equal(typeof system.score.total, 'number');
    assert.equal(system.score.grade, 'A');
  });

  it('--format md prints a Markdown document with the calendar table', async () => {
    const result = await runCli([...businessArgs(UK_CONSULTANCY), '--format', 'md']);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /^# Content System: Northgate Advisory/m);
    assert.match(result.stdout, /\| Day \| Date \| Platform \| Pillar \| Format \| Hook \|/);
    assert.match(result.stdout, /## Gaps/);
  });

  it('terminal output contains positioning, pillars, hooks and the score', async () => {
    const result = await runCli(businessArgs(DHAKA_COACHING));
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Positioning:/);
    assert.match(result.stdout, /Score: 100\/100 \(A\)/);
    assert.match(result.stdout, /Day 30 \(2027-01-05\)/);
  });

  it('--config fills the business and --days overrides it', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'content-system-cli-'));
    const file = path.join(dir, 'business.json');
    try {
      fs.writeFileSync(file, JSON.stringify({ ...DHAKA_COACHING, days: 7 }));
      const result = await runCli(['--config', file, '--format', 'json', '--days', '14']);
      assert.equal(result.status, 0, result.stderr);
      const system = JSON.parse(result.stdout);
      assert.equal(system.calendar.length, 14);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('--file batch mode generates one system per business', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'content-system-cli-'));
    const file = path.join(dir, 'businesses.json');
    try {
      fs.writeFileSync(file, JSON.stringify([DHAKA_COACHING, UK_CONSULTANCY]));
      const result = await runCli(['--file', file, '--format', 'json', '--start-date', START_DATE]);
      assert.equal(result.status, 0, result.stderr);
      const systems = JSON.parse(result.stdout);
      assert.equal(systems.length, 2);
      assert.equal(systems[0].business.name, 'Rise Academy');
      assert.equal(systems[1].business.name, 'Northgate Advisory');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('--out writes the report to a file', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'content-system-cli-'));
    const out = path.join(dir, 'system.md');
    try {
      const result = await runCli([...businessArgs(DHAKA_COACHING), '--format', 'md', '--out', out]);
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.stdout, '');
      const written = fs.readFileSync(out, 'utf8');
      assert.match(written, /^# Content System: Rise Academy/m);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('missing --offer exits 1', async () => {
    const result = await runCli(['--name', 'X', '--niche', 'Y', '--audience', 'Z']);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /--offer/);
  });

  it('an unknown platform exits 1', async () => {
    const result = await runCli([...businessArgs(DHAKA_COACHING), '--platforms', 'facebook']);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Unknown platform/);
  });

  it('an invalid --days exits 1', async () => {
    const result = await runCli([...businessArgs(DHAKA_COACHING), '--days', '0']);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /--days/);
  });

  it('an invalid format exits 1', async () => {
    const result = await runCli([...businessArgs(DHAKA_COACHING), '--format', 'pdf']);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Invalid format/);
  });

  it('a missing config file exits 1', async () => {
    const result = await runCli(['--config', 'does-not-exist.json', '--name', 'X']);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Cannot read config file/);
  });
});
