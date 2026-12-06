// Content pillars and hook banks for content-system-cli.
//
// One pillar per stage of the chain: Position, Content, Trust, Client.
// Every string is a template with slots filled from the business the user
// describes. Nothing here invents a client result, a number, or a promise:
// the Trust pillar tells the user to show their own real work, and the
// Client pillar invites a conversation instead of claiming a result.
// No em dashes anywhere in generated copy.
"use strict";

const STAGES = ["position", "content", "trust", "client"];

const PILLAR_DEFS = {
  position: {
    stage: "position",
    label: "Position",
    purpose:
      "Make {audience} see their problem clearly before any offer appears.",
    angle:
      "Name the real problem {audience} already feel, in their own words.",
  },
  content: {
    stage: "content",
    label: "Content",
    purpose:
      "Teach {audience} something useful about {niche} they can use today.",
    angle:
      "One useful idea per post, tied to {offer} only when it earns the mention.",
  },
  trust: {
    stage: "trust",
    label: "Trust",
    purpose:
      "Show {audience} the work behind {offer} so trust arrives before the call.",
    angle: "Real examples from your own work, never borrowed proof.",
  },
  client: {
    stage: "client",
    label: "Client",
    purpose:
      "Turn readers who trust the work into a conversation about {offer}.",
    angle: "One clear invitation per post, never pressure, always a next step.",
  },
};

// Six hook patterns per pillar. buildPillars picks three per pillar,
// rotated deterministically by a hash of the business name and niche,
// so the same business always gets the same hooks and different
// businesses get a different mix.
const HOOK_BANK = {
  position: [
    "Most {audience} think {niche} is about doing more. It is about doing the right thing first.",
    "{audience}: if {niche} feels confusing, the problem is not you. The problem is nobody named it plainly.",
    "The {audience} I talk to do not ask for more {niche} advice. They ask for one clear answer.",
    "Here is the {niche} mistake I see {audience} make most: they start with tools before they start with the problem.",
    "{niche} is not the goal. The goal is what {audience} can do once {niche} works.",
    "If you are {audience} and {niche} feels like guesswork, you are not behind. The system was never explained to you.",
  ],
  content: [
    "One {niche} idea {audience} can use today: start with the smallest step that still counts.",
    "A 3-step {niche} check for {audience}: name the problem, pick one action, measure it for a week.",
    "{audience}, here is how I think about {niche}: simple first, then better, then faster.",
    "The {niche} question I get asked most by {audience}, answered in 60 seconds.",
    "Three {niche} habits that help {audience} more than any new tool.",
    "What I would tell {audience} starting {niche} this week: learn one thing, use it once, repeat.",
  ],
  trust: [
    "What working on {niche} with {audience} taught me this week.",
    "A real {niche} example from my own work: what changed, and what I would do differently.",
    "{audience} ask me how {offer} actually works. Here is the honest answer, step by step.",
    "One thing I got wrong about {niche}, and what {audience} can learn from it.",
    "Behind the scenes of {offer}: the part nobody sees, and why it matters.",
    "A question {audience} should ask before buying any {niche} help, including mine.",
  ],
  client: [
    "If you are {audience} and {niche} is on your list for this month, here is the simplest next step: {offer}.",
    "{offer} is open for {audience} who want {niche} handled properly. One conversation decides if it fits.",
    "If you are {audience} and you want {niche} handled properly, {offer} is how I do it. Message me and we will see if it fits.",
    "Not sure {offer} fits you? Tell me where {niche} hurts most and I will tell you honestly.",
    "For {audience} who are done guessing at {niche}: the next step is a short call, not a big commitment.",
    "If this post helped, the next one is inside {offer}. {audience}, the door is open.",
  ],
};

const HOOKS_PER_PILLAR = 3;

function fillSlots(template, business) {
  return template
    .replaceAll("{name}", business.name)
    .replaceAll("{niche}", business.niche)
    .replaceAll("{audience}", business.audience)
    .replaceAll("{offer}", business.offer);
}

// Small deterministic hash (djb2). Only used to rotate hook selection so
// the output is stable for the same business and varied across businesses.
function hashString(text) {
  let hash = 5381;
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function pickHooks(stage, business) {
  const bank = HOOK_BANK[stage];
  const start = hashString(business.name + "|" + business.niche + "|" + stage) % bank.length;
  const hooks = [];
  for (let i = 0; i < HOOKS_PER_PILLAR; i += 1) {
    hooks.push(fillSlots(bank[(start + i) % bank.length], business));
  }
  return hooks;
}

function pillarName(stage, business) {
  if (stage === "position") return "The " + business.niche + " problem, named plainly";
  if (stage === "content") return business.niche + " in practice, not theory";
  if (stage === "trust") return "Proof from real " + business.niche + " work";
  return "The next step into " + business.offer;
}

function buildPillars(business) {
  return STAGES.map(function (stage) {
    const def = PILLAR_DEFS[stage];
    return {
      id: stage,
      stage: stage,
      label: def.label,
      name: pillarName(stage, business),
      purpose: fillSlots(def.purpose, business),
      angle: fillSlots(def.angle, business),
      hooks: pickHooks(stage, business),
    };
  });
}

function buildPositioning(business) {
  return (
    business.name +
    " helps " +
    business.audience +
    " get " +
    business.niche +
    " right, through " +
    business.offer +
    ". No noise, no guesswork: one clear system that turns attention into trust, and trust into a conversation."
  );
}

module.exports = {
  STAGES,
  HOOKS_PER_PILLAR,
  buildPillars,
  buildPositioning,
  fillSlots,
};
