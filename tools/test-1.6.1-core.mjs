/*
 * Host-side contract test for the Civ-Autoloader 1.6.1 exploit core.
 *
 * The console is the only place the wave runs, so this pins the constants the
 * known-good 1.6.1 engine ships with: 13 workers, the 7 MiB dirty write, the
 * 0x2340 marker offset, the 0x2600/0x2690 cache floors, the 10-wave copy cap,
 * and the 2 MiB cache read.
 */

import assert from "node:assert/strict";
import {createFspIdentityConfig, VERBOSE_LOGGING} from "../src/core/config.mjs";

const config = createFspIdentityConfig();

assert.equal(VERBOSE_LOGGING, true, "verbose logging starts on in the 1.6.1 config");
assert.equal(config.MARKER_OFFSET, 0x2340, "the copy marker sits at 0x2340");
assert.equal(config.FIELD_MINIMUM_CACHE_HELD, 0x2690, "the field-copy cache floor is 0x2690");
assert.equal(config.WINDOW_MINIMUM_CACHE_HELD, 0x2600, "the receive-window cache floor is 0x2600");
assert.equal(config.MAX_CACHE_WAVES_PER_STEP, 10, "each step gets at most 10 cache waves");
assert.equal(config.CACHE_READ_SIZE, 0x200000, "the widened read is 2 MiB");
assert.equal(config.DIRTY_FILE_SIZE, 0x700000, "the dirty write is 7 MiB");
assert.equal(config.WAVE_READ_SIZE, 0x10000, "one wave reads 64 KiB");

assert.equal(config.WORKER_COUNT, 13, "the wave launches all 13 workers");
assert.equal(config.workerRoles.length, 13, "and every worker slot is active");
assert.equal(config.roleLabels.length, 13, "all 13 roles have labels");
assert.equal(config.roleShort.length, 13, "all 13 roles have short labels");
assert.deepEqual(config.roleLabels, [
    "commit", "bottleneck", "frag0", "frag1", "frag2", "frag3",
    "canary", "filler0", "filler1", "release", "guard0", "guard1", "trigger"
]);
assert.deepEqual(config.workerRoles, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
assert.equal(config.roleDelays.length, 10, "ten staggered roles carry delays");
assert.deepEqual(config.guardDelays, [150000, 300000], "the two guards keep their 150/300 us delays");
assert.deepEqual(config.baselineGuardDelays, [150000, 300000]);
assert.equal(config.MAX_CONTROL_WAVES, 13, "the campaign allows 13 control waves");
assert.equal(config.CANARY_LENGTH, 0x5A0, "the canary is one descriptor array long");

console.log("1.6.1 core config contract: all checks passed");
