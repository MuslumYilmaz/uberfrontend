'use strict';

// Stands in for the driver's own runtime_adapters module (see jest.config.js).
// Same result, but `os` comes from require() instead of a dynamic import().
async function resolveRuntimeAdapters(options) {
  return { os: options.runtimeAdapters?.os ?? require('os') };
}

module.exports = { resolveRuntimeAdapters };
