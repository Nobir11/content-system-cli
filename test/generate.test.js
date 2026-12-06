'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { generateSystem, validateBusiness, validateDays, validatePlatforms } = require('../src/generate');
const { DHAKA_COACHING, UK_CONSULTANCY, START_DATE } = require('./fixtures');

function allStrings(value, found) {
  const out = found || [];
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => allStrings(item, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((item) => allStrings(item, out));
  return out;
}

describe('generateSystem', () => {
  it('builds positioning that names the business, niche, audience and offer', () => {
    const system = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    assert.match(system.positioning, /Rise Academy/);
    assert.match(system.positioning, /spoken English coaching/);
    assert.match(system.positioning, /Bangladeshi university students/);
    assert.match(system.positioning, /8-week spoken English course/);
  });

  it('builds exactly four pillars, one per stage of the chain', () => {
    const system = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    assert.equal(system.pillars.length, 4);
    assert.deepEqual(
      system.pillars.map((pillar) => pillar.stage),
      ['position', 'content', 'trust', 'client']
    );
    for (const pillar of system.pillars) {
      assert.ok(pillar.name.length > 0);
      assert.ok(pillar.purpose.length > 0);
      assert.ok(pillar.angle.length > 0);
    }
  });

  it('gives three hooks per pillar, each naming the niche, audience or offer', () => {
    const system = generateSystem(UK_CONSULTANCY, { startDate: START_DATE });
    for (const pillar of system.pillars) {
      assert.equal(pillar.hooks.length, 3);
      for (const hook of pillar.hooks) {
        assert.ok(
          hook.includes(system.business.niche) ||
            hook.includes(system.business.audience) ||
            hook.includes(system.business.offer),
          'hook does not reference the business: ' + hook
        );
      }
    }
  });

  it('produces identical output for the same input (deterministic)', () => {
    const first = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    const second = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    // generatedAt is a wall-clock timestamp, so it is the one field
    // allowed to differ between two runs.
    delete first.generatedAt;
    delete second.generatedAt;
    assert.deepEqual(first, second);
  });

  it('gives different hook mixes to different businesses', () => {
    const first = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    const second = generateSystem(UK_CONSULTANCY, { startDate: START_DATE });
    const firstHooks = first.pillars.flatMap((pillar) => pillar.hooks).join(' ');
    const secondHooks = second.pillars.flatMap((pillar) => pillar.hooks).join(' ');
    assert.notEqual(firstHooks, secondHooks);
  });

  it('contains no em dash and no "tailored" in any generated string', () => {
    const system = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    for (const text of allStrings(system)) {
      assert.ok(!text.includes('—'), 'em dash found in: ' + text);
      assert.ok(!text.toLowerCase().includes('tailored'), 'banned word found in: ' + text);
    }
  });

  it('builds templates for every requested platform and pillar', () => {
    const system = generateSystem(DHAKA_COACHING, { startDate: START_DATE });
    for (const platform of ['linkedin', 'threads', 'instagram', 'x']) {
      assert.ok(system.templates[platform], 'missing templates for ' + platform);
      for (const pillar of ['position', 'content', 'trust', 'client']) {
        assert.ok(system.templates[platform][pillar], 'missing template for ' + platform + '/' + pillar);
        assert.match(system.templates[platform][pillar], new RegExp(system.business.niche.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      }
    }
  });

  it('throws for a missing business field', () => {
    assert.throws(
      () => generateSystem({ name: 'X', niche: 'Y', audience: 'Z' }, { startDate: START_DATE }),
      /offer/
    );
    assert.throws(() => generateSystem(null, {}), /Business must be an object/);
    assert.throws(() => generateSystem({ name: ' ', niche: 'Y', audience: 'Z', offer: 'W' }, {}), /name/);
  });

  it('validateDays accepts 1 to 90 and rejects the rest', () => {
    assert.equal(validateDays(undefined), 30);
    assert.equal(validateDays(7), 7);
    assert.throws(() => validateDays(0), /--days/);
    assert.throws(() => validateDays(91), /--days/);
    assert.throws(() => validateDays(2.5), /--days/);
    assert.throws(() => validateDays('soon'), /--days/);
  });

  it('validatePlatforms defaults to all four and rejects unknown names', () => {
    assert.deepEqual(validatePlatforms(undefined), ['linkedin', 'threads', 'instagram', 'x']);
    assert.deepEqual(validatePlatforms('linkedin,threads'), ['linkedin', 'threads']);
    assert.deepEqual(validatePlatforms(['x', 'x', 'threads']), ['x', 'threads']);
    assert.throws(() => validatePlatforms('facebook'), /Unknown platform/);
    assert.throws(() => validatePlatforms([]), /At least one platform/);
  });
});
