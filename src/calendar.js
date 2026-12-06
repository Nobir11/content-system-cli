// 30-day content calendar builder.
// Deterministic: pillar, platform, format and hook all rotate by day
// index, so the same input always produces the same calendar and every
// pillar stays in rotation. No randomness, no network.
"use strict";

const FORMATS = {
  linkedin: ["story post", "how-to post", "lesson post", "question post", "list post"],
  threads: ["one-line hook", "short take", "question thread", "list thread"],
  instagram: ["carousel", "reel script", "caption post", "story poll"],
  x: ["hot take", "short thread", "question post", "list post"],
};

const PLATFORMS = ["linkedin", "threads", "instagram", "x"];

const PLATFORM_LABELS = {
  linkedin: "LinkedIn",
  threads: "Threads",
  instagram: "Instagram",
  x: "X",
};

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(date, days) {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function parseStartDate(value) {
  if (value === null || value === undefined || value === "") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new TypeError("--start-date must be YYYY-MM-DD, got: " + value);
  }
  const parsed = new Date(value + "T00:00:00.000Z");
  if (Number.isNaN(parsed.getTime()) || formatDate(parsed) !== value) {
    throw new TypeError("--start-date is not a real date: " + value);
  }
  return parsed;
}

function defaultStartDate() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

// Outline: a short writing brief for the day, derived from the format
// and the hook. It tells the writer what to produce, not what to claim.
function outlineFor(format, hook) {
  if (format === "carousel") return "Carousel of 5 slides on: " + hook;
  if (format === "reel script") return "30 second reel script on: " + hook;
  if (format === "story poll") return "Story poll asking: " + hook;
  if (format === "one-line hook") return "One post, under 500 characters: " + hook;
  if (format === "short take") return "Short take, 2 to 3 sentences: " + hook;
  if (format === "hot take") return "One blunt take, then the reason: " + hook;
  if (format === "short thread") return "Thread of 3 to 5 short posts on: " + hook;
  if (format === "list thread") return "Numbered thread, 4 items: " + hook;
  if (format === "question thread") return "Open with the question, then answer it: " + hook;
  if (format === "question post") return "Ask the question, then give your own answer: " + hook;
  if (format === "list post") return "Numbered list of 4 items on: " + hook;
  if (format === "how-to post") return "Step by step, 3 steps: " + hook;
  if (format === "lesson post") return "One lesson, one example: " + hook;
  if (format === "story post") return "Short story, then the point: " + hook;
  return "Write 120 to 180 words on: " + hook;
}

function buildCalendar(pillars, options) {
  const days = options.days;
  const platforms = options.platforms;
  const startDate = options.startDate;
  const hookCounters = {};
  for (const pillar of pillars) hookCounters[pillar.id] = 0;

  const calendar = [];
  const formatCounters = {};
  for (const platform of platforms) formatCounters[platform] = 0;
  for (let day = 1; day <= days; day += 1) {
    const index = day - 1;
    const pillar = pillars[index % pillars.length];
    const platform = platforms[index % platforms.length];
    const formats = FORMATS[platform];
    const format = formats[formatCounters[platform] % formats.length];
    formatCounters[platform] += 1;
    const hookList = pillar.hooks;
    const hook = hookList[hookCounters[pillar.id] % hookList.length];
    hookCounters[pillar.id] += 1;

    calendar.push({
      day: day,
      date: formatDate(addDays(startDate, index)),
      platform: platform,
      pillar: pillar.id,
      format: format,
      hook: hook,
      outline: outlineFor(format, hook),
    });
  }
  return calendar;
}

module.exports = {
  PLATFORMS,
  PLATFORM_LABELS,
  FORMATS,
  parseStartDate,
  defaultStartDate,
  buildCalendar,
  outlineFor,
};
