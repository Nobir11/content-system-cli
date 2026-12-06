'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { generateSystem } = require('../src/generate');
const { scoreSystem, gradeFor } = require('../src/score');
const { DHAKA_COACHING, START_DATE } = require('./fixtures');

describe('score', () => {
  it('grades on the A to F scale', () => {
    assert.equal(gradeFor(95), 'A');
    assert.equal(gradeFor(85), 'B');
    assert.equal(gradeFor(75), 'C');
    assert.equal(gradeFor(65), 'D');
    assert.equal(gradeFor(40), 'F');
  });

  it('scores a full 30-day, four-platform system high with no real gaps', () => {
    const system = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    assert.ok(system.score.total >= 90, 'full system scored ' + system.score.total);
    assert.equal(system.score.grade, 'A');
    assert.equal(system.score.breakdown['pillar-balance'], 25);
    assert.equal(system.score.breakdown['platform-coverage'], 25);
    assert.equal(system.score.breakdown['format-variety'], 25);
    assert.equal(system.score.breakdown.completeness, 25);
    assert.deepEqual(system.score.gaps, ['No gaps found: every pillar, platform and format the system needs is covered.']);
  });

  it('scores a single-platform, 7-day system lower and flags every gap', () => {
    const system = generateSystem(DHAKA_COACHING, { startDate: START_DATE, days: 7, platforms: ['linkedin'] });
    assert.ok(system.score.total < 80, 'restricted system scored ' + system.score.total);
    assert.equal(system.score.grade, 'C');
    assert.ok(system.score.breakdown['platform-coverage'] < 25);
    const gaps = system.score.gaps.join(' ');
    assert.match(gaps, /Threads is not in this system/);
    assert.match(gaps, /Instagram is not in this system/);
    assert.match(gaps, /X is not in this system/);
    assert.match(gaps, /Short calendar: 7 days/);
    assert.match(gaps, /Single-platform risk/);
  });

  it('flags a missing pillar in the gaps', () => {
    const system = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    const broken = JSON.parse(JSON.stringify(system));
    broken.calendar = broken.calendar.filter((day) => day.pillar !== 'client');
    const score = scoreSystem(broken);
    assert.ok(score.gaps.some((gap) => gap.startsWith('Pillar gap: Client')), 'no client pillar gap flagged');
    assert.ok(score.total < system.score.total);
  });

  it('scores a two-platform system between the full and single-platform systems', () => {
    const full = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    const two = generateSystem(DHAKA_COACHING, { startDate: START_DATE, platforms: ['linkedin', 'threads'] });
    const one = generateSystem(DHAKA_COACHING, { startDate: START_DATE, platforms: ['linkedin'] });
    assert.ok(two.score.total > one.score.total, 'two platforms should outscore one');
    assert.ok(two.score.total < full.score.total, 'two platforms should score below four');
    assert.equal(two.score.breakdown['platform-coverage'], 13);
  });
});
