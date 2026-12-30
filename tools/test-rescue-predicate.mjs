/*
 * Host-side regression for the stock-rescue predicate ported from autoloader 1.7.5.
 *
 * A total miss only asks for extra absorber storages when the base absorber did NOT carve
 * the class-51 slab. If it carved, chunk 0 is already the candidate's placement and keeping
 * it open would shift the candidate away from the fixed 0x670 aim.
 */

import assert from "node:assert/strict";

const {isStockRescueMiss} = await import("../src/core/helpers/safety-verdict.mjs");

const cleanMiss = {aliasReadbackState: "original", aliasReadbackMiss: "total",
    absorberCarved: false, aliasSwapTarget: null};

assert.equal(isStockRescueMiss(cleanMiss), true, "an uncarved clean miss arms rescue");
assert.equal(isStockRescueMiss({...cleanMiss, absorberCarved: true}), false,
             "a carved absorber retries the normal placement instead of rescue");
assert.equal(isStockRescueMiss({...cleanMiss, absorberCarved: null}), false,
             "an unknown carve state must not arm rescue");
assert.equal(isStockRescueMiss({...cleanMiss, aliasSwapTarget: {kind: "pin"}}), false,
             "a witness swap is not a total miss");
assert.equal(isStockRescueMiss({...cleanMiss, aliasReadbackMiss: "band"}), false,
             "a band miss is not a total miss");
assert.equal(isStockRescueMiss({...cleanMiss, aliasReadbackState: "aliased"}), false,
             "a hit never arms rescue");

console.log("stock rescue predicate checks passed");
