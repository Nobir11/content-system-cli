// Terminal reporter: a readable plain-text system report.
"use strict";

const { PLATFORM_LABELS } = require("../calendar");

function renderTerminal(system) {
  const lines = [];
  lines.push("Content System: " + system.business.name);
  lines.push("Niche: " + system.business.niche);
  lines.push("Audience: " + system.business.audience);
  lines.push("Offer: " + system.business.offer);
  lines.push("Days: " + system.days + " (from " + system.startDate + ")");
  lines.push("Platforms: " + system.platforms.map(function (p) { return PLATFORM_LABELS[p]; }).join(", "));
  lines.push("");
  lines.push("Positioning:");
  lines.push("  " + system.positioning);
  lines.push("");
  lines.push("Score: " + system.score.total + "/100 (" + system.score.grade + ")");
  lines.push("Breakdown:");
  for (const key of Object.keys(system.score.breakdown)) {
    lines.push("  " + key + ": " + system.score.breakdown[key]);
  }
  lines.push("");
  lines.push("Pillars:");
  for (const pillar of system.pillars) {
    lines.push("  [" + pillar.label + "] " + pillar.name);
    lines.push("    Purpose: " + pillar.purpose);
    lines.push("    Angle: " + pillar.angle);
  }
  lines.push("");
  lines.push("Hooks:");
  for (const pillar of system.pillars) {
    lines.push("  " + pillar.label + ":");
    for (const hook of pillar.hooks) {
      lines.push("    - " + hook);
    }
  }
  lines.push("");
  lines.push("Calendar (" + system.calendar.length + " days):");
  for (const day of system.calendar) {
    lines.push(
      "  Day " + day.day + " (" + day.date + ") [" + PLATFORM_LABELS[day.platform] + " | " + day.pillar + " | " + day.format + "]"
    );
    lines.push("    Hook: " + day.hook);
    lines.push("    Brief: " + day.outline);
  }
  lines.push("");
  lines.push("Post templates:");
  for (const platform of system.platforms) {
    lines.push("  " + PLATFORM_LABELS[platform] + " (Position pillar):");
    for (const line of system.templates[platform].position.split("\n")) {
      lines.push("    " + line);
    }
  }
  lines.push("");
  lines.push("Gaps:");
  for (const gap of system.score.gaps) {
    lines.push("  - " + gap);
  }
  return lines.join("\n");
}

function renderTerminalBatch(systems) {
  const separator = "-".repeat(60);
  return systems.map(function (system) { return renderTerminal(system); }).join("\n" + separator + "\n");
}

module.exports = { renderTerminal, renderTerminalBatch };
