// Post templates: one ready-to-use structure per platform.
// Slots are filled from the business; [bracket] slots are left for the
// user to fill with their own story, example or result. Templates never
// invent a result, a number, or a client story.
"use strict";

const { fillSlots } = require("./pillars");

function linkedinTemplate(business, pillar) {
  return [
    "[Hook: " + pillar.hooks[0] + "]",
    "",
    "Context: " + pillar.purpose,
    "[Your story or example here, in 2 to 3 lines.]",
    "",
    "What this means for " + business.audience + ":",
    "[One clear insight about " + business.niche + ", in your own words.]",
    "",
    "If this sounds like you, the next step is " + business.offer + ".",
    "What is the one " + business.niche + " problem you would fix first? Tell me in the comments.",
  ].join("\n");
}

function threadsTemplate(business, pillar) {
  return [
    pillar.hooks[0],
    "",
    "Most " + business.audience + " get this backwards.",
    "[One short reason why, in your own words.]",
    "",
    "The fix is simple: start with " + business.niche + " done properly.",
    "That is what " + business.offer + " is for.",
  ].join("\n");
}

function instagramTemplate(business, pillar) {
  return [
    "Hook (first line): " + pillar.hooks[0],
    "",
    "Caption:",
    pillar.purpose,
    "[Your example here, in 2 to 3 lines.]",
    "",
    business.offer + " helps " + business.audience + " with " + business.niche + ".",
    "Comment START and I will reply with the first step.",
  ].join("\n");
}

function xTemplate(business, pillar) {
  return [
    pillar.hooks[0],
    "",
    business.niche + " is not about more. It is about right.",
    "[One line of proof from your own work.]",
    "",
    "That is why I built " + business.offer + " for " + business.audience + ".",
  ].join("\n");
}

const TEMPLATE_BUILDERS = {
  linkedin: linkedinTemplate,
  threads: threadsTemplate,
  instagram: instagramTemplate,
  x: xTemplate,
};

function buildTemplates(business, pillars, platforms) {
  const templates = {};
  for (const platform of platforms) {
    const builder = TEMPLATE_BUILDERS[platform];
    if (!builder) continue;
    templates[platform] = {};
    for (const pillar of pillars) {
      templates[platform][pillar.id] = builder(business, pillar);
    }
  }
  return templates;
}

module.exports = { buildTemplates, fillSlots };
