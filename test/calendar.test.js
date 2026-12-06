'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { generateSystem } = require('../src/generate');
const { parseStartDate } = require('../src/calendar');
const { DHAKA_COACHING, START_DATE } = require('./fixtures');

describe('calendar', () => {
  it('builds exactly 30 days by default, numbered 1 to 30 in order', () => {
    const system = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    assert.equal(system.calendar.length, 30);
    assert.deepEqual(
      system.calendar.map((day) => day.day),
      Array.from({ length: 30 }, (_, i) => i + 1)
    );
  });

  it('starts on the given start date and advances one day at a time', () => {
    const system = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    assert.equal(system.calendar[0].date, '2026-12-07');
    assert.equal(system.calendar[1].date, '2026-12-08');
    assert.equal(system.calendar[29].date, '2027-01-05');
  });

  it('covers every pillar at least 6 times in 30 days', () => {
    const system = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    const counts = {};
    for (const day of system.calendar) counts[day.pillar] = (counts[day.pillar] || 0) + 1;
    assert.deepEqual(Object.keys(counts).sort(), ['client', 'content', 'position', 'trust']);
    for (const pillar of ['position', 'content', 'trust', 'client']) {
      assert.ok(counts[pillar] >= 6, pillar + ' appears only ' + counts[pillar] + ' times');
    }
  });

  it('uses only the requested platforms', () => {
    const system = generateSystem(DHAKA_COACHING, { startDate: START_DATE, platforms: ['threads', 'instagram'] });
    const used = new Set(system.calendar.map((day) => day.platform));
    assert.deepEqual(Array.from(used).sort(), ['instagram', 'threads']);
  });

  it('gives every day a hook, a format and a writing brief', () => {
    const system = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    for (const day of system.calendar) {
      assert.ok(day.hook.length > 0, 'day ' + day.day + ' has no hook');
      assert.ok(day.format.length > 0, 'day ' + day.day + ' has no format');
      assert.ok(day.outline.length > 0, 'day ' + day.day + ' has no outline');
      assert.ok(day.outline.includes(day.hook), 'day ' + day.day + ' brief does not carry its hook');
    }
  });

  it('respects --days for short and long calendars', () => {
    const short = generateSystem(DHAKA_COACHING, { startDate: START_DATE, days: 7 });
    assert.equal(short.calendar.length, 7);
    const long = generateSystem(DHAKA_COACHING, { startDate: START_DATE, days: 60 });
    assert.equal(long.calendar.length, 60);
    assert.equal(long.calendar[59].date, '2027-02-04');
  });

  it('parseStartDate accepts real YYYY-MM-DD dates and rejects the rest', () => {
    assert.equal(parseStartDate('2026-12-07').toISOString().slice(0, 10), '2026-12-07');
    assert.equal(parseStartDate(null), null);
    assert.throws(() => parseStartDate('07/12/2026'), /--start-date/);
    assert.throws(() => parseStartDate('2026-02-30'), /--start-date/);
    assert.throws(() => parseStartDate('2026-13-01'), /--start-date/);
  });
});
