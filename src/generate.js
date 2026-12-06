// Main generator: validates a business description and builds the full
// content system: positioning, pillars, hooks, calendar, templates, score.
// Pure function of its input: no network, no randomness, no file access.
"use strict";

const { buildPillars, buildPositioning } = require("./pillars");
const { buildCalendar, parseStartDate, defaultStartDate, PLATFORMS } = require("./calendar");
const { buildTemplates } = require("./templates");
const { scoreSystem } = require("./score");

const MAX_DAYS = 90;
const MIN_DAYS = 1;

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

function validateBusiness(business) {
  if (!business || typeof business !== "object" || Array.isArray(business)) {
    throw new TypeError("Business must be an object with name, niche, audience and offer");
  }
  for (const field of ["name", "niche", "audience", "offer"]) {
    if (!isNonEmptyString(business[field])) {
      throw new TypeError("Business field '" + field + "' is required and must be a non-empty string");
    }
  }
  return {
    name: business.name.trim(),
    niche: business.niche.trim(),
    audience: business.audience.trim(),
    offer: business.offer.trim(),
  };
}

function validateDays(days) {
  if (days === undefined || days === null) return 30;
  const parsed = Number(days);
  if (!Number.isInteger(parsed) || parsed < MIN_DAYS || parsed > MAX_DAYS) {
    throw new TypeError("--days must be a whole number from 1 to 90, got: " + days);
  }
  return parsed;
}

function validatePlatforms(platforms) {
  if (platforms === undefined || platforms === null) return PLATFORMS.slice();
  const list = Array.isArray(platforms) ? platforms : String(platforms).split(",");
  const cleaned = [];
  for (const raw of list) {
    const name = String(raw).trim().toLowerCase();
    if (name === "") continue;
    if (PLATFORMS.indexOf(name) === -1) {
      throw new TypeError("Unknown platform: " + name + " (expected one of " + PLATFORMS.join(", ") + ")");
    }
    if (cleaned.indexOf(name) === -1) cleaned.push(name);
  }
  if (cleaned.length === 0) {
    throw new TypeError("At least one platform is required");
  }
  return cleaned;
}

function generateSystem(businessInput, optionsInput) {
  const business = validateBusiness(businessInput);
  const options = optionsInput || {};
  const days = validateDays(options.days);
  const platforms = validatePlatforms(options.platforms);
  const startDate =
    options.startDate === undefined || options.startDate === null
      ? defaultStartDate()
      : parseStartDate(options.startDate);

  const positioning = buildPositioning(business);
  const pillars = buildPillars(business);
  const calendar = buildCalendar(pillars, { days, platforms, startDate });
  const templates = buildTemplates(business, pillars, platforms);

  const system = {
    business,
    days,
    platforms,
    startDate: startDate.toISOString().slice(0, 10),
    positioning,
    pillars,
    calendar,
    templates,
    generatedAt: new Date().toISOString(),
  };
  system.score = scoreSystem(system);
  return system;
}

module.exports = { generateSystem, validateBusiness, validateDays, validatePlatforms, MAX_DAYS };
