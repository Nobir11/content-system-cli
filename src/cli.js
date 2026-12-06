#!/usr/bin/env node

// content-system: generate a complete content system for a business.
// Usage: content-system --name "Acme" --niche "..." --audience "..." --offer "..."
// See --help for all flags. Zero dependencies, no network.
"use strict";

const fs = require("fs");
const path = require("path");

const VERSION = require("../package.json").version;

const USAGE = [
  "Usage: content-system --name <name> --niche <niche> --audience <audience> --offer <offer> [--days n] [--platforms a,b] [--start-date YYYY-MM-DD] [--format terminal|md|json] [--out file] [--config path] [--file businesses.json]",
  "",
  "Generate a complete content system: positioning, pillars, hooks, a 30-day calendar and post templates.",
  "",
  "Business:",
  "  --name <name>          Business name (required)",
  "  --niche <niche>        What the business does (required)",
  "  --audience <audience>  Who it serves (required)",
  "  --offer <offer>        The core offer (required)",
  "",
  "Options:",
  "  --days <n>             Calendar length in days, 1 to 90 (default: 30)",
  "  --platforms <list>     Comma list from linkedin,threads,instagram,x (default: all four)",
  "  --start-date <date>    First calendar day, YYYY-MM-DD (default: today)",
  "  --format <format>      Report format: terminal, md or json (default: terminal)",
  "  --out <file>           Write the report to a file instead of stdout",
  "  --config <path>        JSON config file with business and option keys",
  "  --file <businesses.json>  Batch mode: generate one system per business in a JSON list",
  "  --help                 Print this usage and exit",
  "  --version              Print the version and exit",
].join("\n");

const VALUE_FLAGS = [
  "--name", "--niche", "--audience", "--offer",
  "--days", "--platforms", "--start-date",
  "--format", "--out", "--config", "--file",
];

function fail(message) {
  console.error("Error: " + message);
  process.exit(1);
}

function parseArgs(argv) {
  const options = {
    name: null, niche: null, audience: null, offer: null,
    days: null, platforms: null, startDate: null,
    format: null, out: null, config: null, file: null,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    let flag = arg;
    let inlineValue = null;
    const eqIndex = arg.indexOf("=");
    if (arg.startsWith("--") && eqIndex !== -1) {
      flag = arg.slice(0, eqIndex);
      inlineValue = arg.slice(eqIndex + 1);
    }

    if (flag === "--help") {
      console.log(USAGE);
      process.exit(0);
    }
    if (flag === "--version") {
      console.log(VERSION);
      process.exit(0);
    }

    if (VALUE_FLAGS.indexOf(flag) !== -1) {
      let value = inlineValue;
      if (value === null) {
        if (i + 1 >= argv.length) {
          fail(flag + " requires a value.");
        }
        value = argv[i + 1];
        i++;
      }
      if (value === "") {
        fail(flag + " requires a value.");
      }
      if (flag === "--name") options.name = value;
      if (flag === "--niche") options.niche = value;
      if (flag === "--audience") options.audience = value;
      if (flag === "--offer") options.offer = value;
      if (flag === "--days") options.days = value;
      if (flag === "--platforms") options.platforms = value;
      if (flag === "--start-date") options.startDate = value;
      if (flag === "--format") options.format = value;
      if (flag === "--out") options.out = value;
      if (flag === "--config") options.config = value;
      if (flag === "--file") options.file = value;
      continue;
    }

    if (arg.startsWith("-")) {
      fail("Unknown flag: " + arg);
    }
    fail("Unexpected argument: " + arg);
  }

  return options;
}

function loadJsonFile(filePath, label) {
  let raw;
  try {
    raw = fs.readFileSync(filePath, "utf8");
  } catch (err) {
    fail("Cannot read " + label + ": " + filePath + " (" + err.message + ")");
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    fail("Invalid JSON in " + label + ": " + filePath + " (" + err.message + ")");
  }
}

function parsePositiveInt(value, name) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    fail(name + " must be a positive integer, got: " + value);
  }
  return parsed;
}

function render(system, format) {
  if (format === "md") {
    return require("./reporters/markdown.js").renderMarkdown(system);
  }
  if (format === "json") {
    return require("./reporters/json.js").renderJson(system);
  }
  return require("./reporters/terminal.js").renderTerminal(system);
}

function renderBatch(systems, format) {
  if (format === "md") {
    return require("./reporters/markdown.js").renderMarkdownBatch(systems);
  }
  if (format === "json") {
    return require("./reporters/json.js").renderJsonBatch(systems);
  }
  return require("./reporters/terminal.js").renderTerminalBatch(systems);
}

function writeOutput(output, outPath) {
  const text = output.endsWith("\n") ? output : output + "\n";
  if (outPath) {
    const dir = path.dirname(path.resolve(outPath));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(outPath, text, "utf8");
  } else {
    process.stdout.write(text);
  }
}

function resolveBusiness(options, config) {
  const business = {
    name: options.name !== null ? options.name : config.name,
    niche: options.niche !== null ? options.niche : config.niche,
    audience: options.audience !== null ? options.audience : config.audience,
    offer: options.offer !== null ? options.offer : config.offer,
  };
  for (const field of ["name", "niche", "audience", "offer"]) {
    if (business[field] === undefined || business[field] === null || String(business[field]).trim() === "") {
      fail("Missing required business field: --" + field + " (or set it in the config file)");
    }
  }
  return business;
}

function resolveOptions(options, config) {
  return {
    days: options.days !== null ? options.days : config.days,
    platforms: options.platforms !== null ? options.platforms : config.platforms,
    startDate: options.startDate !== null ? options.startDate : config.startDate,
  };
}

function main() {
  const options = parseArgs(process.argv.slice(2));

  let format = "terminal";
  let config = {};

  if (options.config) {
    config = loadJsonFile(options.config, "config file");
    if (config === null || typeof config !== "object" || Array.isArray(config)) {
      fail("Config file must contain a JSON object: " + options.config);
    }
  }

  if (config.format !== undefined) format = config.format;
  if (options.format !== null) format = options.format;
  if (format !== "terminal" && format !== "md" && format !== "json") {
    fail("Invalid format: " + format + " (expected terminal, md or json)");
  }

  let generateSystem;
  try {
    generateSystem = require("./generate.js").generateSystem;
  } catch (err) {
    fail("Cannot load the generator (src/generate.js): " + err.message);
  }
  if (typeof generateSystem !== "function") {
    fail("src/generate.js does not export generateSystem.");
  }

  if (options.file) {
    if (options.name !== null || options.niche !== null || options.audience !== null || options.offer !== null) {
      fail("Provide either a business (--name, --niche, --audience, --offer) or --file, not both.");
    }
    const list = loadJsonFile(options.file, "business list file");
    if (!Array.isArray(list) || list.length === 0) {
      fail("Batch file must contain a non-empty JSON list of businesses: " + options.file);
    }
    const systems = [];
    for (let i = 0; i < list.length; i++) {
      const entry = list[i];
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        fail("Batch entry " + (i + 1) + " is not a business object");
      }
      try {
        systems.push(
          generateSystem(entry, {
            days: entry.days !== undefined ? entry.days : resolveOptions(options, config).days,
            platforms: entry.platforms !== undefined ? entry.platforms : resolveOptions(options, config).platforms,
            startDate: entry.startDate !== undefined ? entry.startDate : resolveOptions(options, config).startDate,
          })
        );
      } catch (err) {
        fail("Batch entry " + (i + 1) + " (" + (entry.name || "unnamed") + "): " + err.message);
      }
    }
    writeOutput(renderBatch(systems, format), options.out);
    process.exit(0);
  }

  const business = resolveBusiness(options, config);
  const resolved = resolveOptions(options, config);
  let system;
  try {
    system = generateSystem(business, resolved);
  } catch (err) {
    console.error("Error: " + err.message);
    process.exit(1);
  }
  if (!system) {
    console.error("Error: Generator returned no system.");
    process.exit(1);
  }

  writeOutput(render(system, format), options.out);
  process.exit(0);
}

main();
