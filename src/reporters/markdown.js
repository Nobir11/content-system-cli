// Markdown reporter: a shareable system document.
"use strict";

const { PLATFORM_LABELS } = require("../calendar");

function renderMarkdown(system) {
  const lines = [];
  lines.push("# Content System: " + system.business.name);
  lines.push("");
  lines.push("- Niche: " + system.business.niche);
  lines.push("- Audience: " + system.business.audience);
  lines.push("- Offer: " + system.business.offer);
  lines.push("- Days: " + system.days + " (from " + system.startDate + ")");
  lines.push("- Platforms: " + system.platforms.map(function (p) { return PLATFORM_LABELS[p]; }).join(", "));
  lines.push("");
  lines.push("## Positioning");
  lines.push("");
  lines.push(system.positioning);
  lines.push("");
  lines.push("## Score: " + system.score.total + "/100 (" + system.score.grade + ")");
  lines.push("");
  for (const key of Object.keys(system.score.breakdown)) {
    lines.push("- " + key + ": " + system.score.breakdown[key]);
  }
  lines.push("");
  lines.push("## Pillars");
  lines.push("");
  for (const pillar of system.pillars) {
    lines.push("### " + pillar.label + ": " + pillar.name);
    lines.push("");
    lines.push("Purpose: " + pillar.purpose);
    lines.push("");
    lines.push("Angle: " + pillar.angle);
    lines.push("");
    lines.push("Hooks:");
    lines.push("");
    for (const hook of pillar.hooks) {
      lines.push("- " + hook);
    }
    lines.push("");
  }
  lines.push("## Calendar");
  lines.push("");
  lines.push("| Day | Date | Platform | Pillar | Format | Hook |");
  lines.push("| --- | --- | --- | --- | --- | --- |");
  for (const day of system.calendar) {
    lines.push(
      "| " + day.day + " | " + day.date + " | " + PLATFORM_LABELS[day.platform] +
      " | " + day.pillar + " | " + day.format + " | " + day.hook + " |"
    );
  }
  lines.push("");
  lines.push("### Daily briefs");
  lines.push("");
  for (const day of system.calendar) {
    lines.push("- Day " + day.day + ": " + day.outline);
  }
  lines.push("");
  lines.push("## Post templates");
  lines.push("");
  for (const platform of system.platforms) {
    lines.push("### " + PLATFORM_LABELS[platform]);
    lines.push("");
    for (const pillar of system.pillars) {
      lines.push("#### " + pillar.label);
      lines.push("");
      lines.push(system.templates[platform][pillar.id]);
      lines.push("");
    }
  }
  lines.push("## Gaps");
  lines.push("");
  for (const gap of system.score.gaps) {
    lines.push("- " + gap);
  }
  lines.push("");
  return lines.join("\n");
}

function renderMarkdownBatch(systems) {
  return systems.map(function (system) { return renderMarkdown(system); }).join("\n---\n\n");
}

module.exports = { renderMarkdown, renderMarkdownBatch };
