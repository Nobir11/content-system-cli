// JSON reporter: the raw system object, pretty-printed.
"use strict";

function renderJson(system) {
  return JSON.stringify(system, null, 2);
}

function renderJsonBatch(systems) {
  return JSON.stringify(systems, null, 2);
}

module.exports = { renderJson, renderJsonBatch };
