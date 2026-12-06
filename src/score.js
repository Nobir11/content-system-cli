// System score: 0 to 100, grades A to F, same scale as website-audit-cli.
// Four parts, 25 points each:
//   pillar balance   - every pillar appears in the calendar, evenly
//   platform cover   - how many of the four platforms the system uses
//   format variety   - how many distinct formats the calendar uses
//   completeness     - positioning, hooks and templates all present
// Gaps name the exact shortfall and what it costs, so the score is a
// working list, not just a number.
"use strict";

const { PLATFORMS, PLATFORM_LABELS } = require("./calendar");

const MISSING_PLATFORM_REASON = {
  linkedin: "LinkedIn is where longer trust-building posts live, so the system misses the readers who decide on depth.",
  threads: "Threads is where short daily posts reach new readers, so the system misses fast discovery.",
  instagram: "Instagram is where visual proof and reels reach new readers, so the system misses the visual audience.",
  x: "X is where hot takes travel fast, so the system misses real-time conversation.",
};

function gradeFor(total) {
  if (total >= 90) return "A";
  if (total >= 80) return "B";
  if (total >= 70) return "C";
  if (total >= 60) return "D";
  return "F";
}

function pillarBalanceScore(calendar, pillars) {
  const counts = {};
  for (const pillar of pillars) counts[pillar.id] = 0;
  for (const day of calendar) {
    if (day.pillar in counts) counts[day.pillar] += 1;
  }
  const present = Object.values(counts).filter(function (n) {
    return n > 0;
  }).length;
  if (present === 0) return { points: 0, counts };
  const min = Math.min.apply(null, Object.values(counts));
  const max = Math.max.apply(null, Object.values(counts));
  // A spread of at most one between pillars is as even as a calendar can
  // be, so it earns full balance points; wider spreads lose points.
  const balance = max - min <= 1 ? 1 : min / max;
  const points = Math.round((present / pillars.length) * 15 + balance * 10);
  return { points, counts };
}

function platformScore(platforms) {
  return Math.round((platforms.length / PLATFORMS.length) * 25);
}

function formatVarietyScore(calendar) {
  const formats = new Set(calendar.map(function (day) {
    return day.format;
  }));
  if (formats.size >= 8) return 25;
  return Math.round((formats.size / 8) * 25);
}

function completenessScore(system) {
  let points = 25;
  if (!system.positioning || system.positioning.trim() === "") points -= 10;
  const hookCount = system.pillars.reduce(function (total, pillar) {
    return total + (pillar.hooks ? pillar.hooks.length : 0);
  }, 0);
  if (hookCount < system.pillars.length * 3) points -= 10;
  const templatePlatforms = Object.keys(system.templates || {}).length;
  if (templatePlatforms < system.platforms.length) points -= 5;
  return Math.max(0, points);
}

function scoreSystem(system) {
  const pillar = pillarBalanceScore(system.calendar, system.pillars);
  const platform = platformScore(system.platforms);
  const variety = formatVarietyScore(system.calendar);
  const complete = completenessScore(system);
  const total = pillar.points + platform + variety + complete;

  const gaps = [];
  for (const pillarDef of system.pillars) {
    if (pillar.counts[pillarDef.id] === 0) {
      gaps.push(
        "Pillar gap: " +
          pillarDef.label +
          " never appears in the calendar, so readers never hear that part of the story."
      );
    }
  }
  const smallest = Math.min.apply(null, Object.values(pillar.counts));
  const largest = Math.max.apply(null, Object.values(pillar.counts));
  if (largest - smallest >= 3 && smallest > 0) {
    gaps.push(
      "Pillar imbalance: one pillar appears " +
        largest +
        " times and another only " +
        smallest +
        " times, so the system leans on one stage of the chain."
    );
  }
  for (const platform of PLATFORMS) {
    if (system.platforms.indexOf(platform) === -1) {
      gaps.push("Platform gap: " + PLATFORM_LABELS[platform] + " is not in this system. " + MISSING_PLATFORM_REASON[platform]);
    }
  }
  if (system.calendar.length < 30) {
    gaps.push(
      "Short calendar: " +
        system.calendar.length +
        " days is a sprint, not a system. A 30-day run keeps every pillar in rotation."
    );
  }
  if (system.platforms.length === 1) {
    gaps.push(
      "Single-platform risk: the whole system depends on one platform, so one algorithm change can silence it."
    );
  }
  if (gaps.length === 0) {
    gaps.push("No gaps found: every pillar, platform and format the system needs is covered.");
  }

  return {
    total,
    grade: gradeFor(total),
    breakdown: {
      "pillar-balance": pillar.points,
      "platform-coverage": platform,
      "format-variety": variety,
      completeness: complete,
    },
    gaps,
  };
}

module.exports = { scoreSystem, gradeFor };
