/*
 * Host-side test for the save-root donor wipe.
 *
 * kaiHEN's donor pair (/main and /main.npdm) shifts the fsp-srv heap baseline
 * when it survives into a later core run, so both the pre-attempt wipe and the
 * cleanup path must remove the pair and commit the deletion.
 */

import assert from "node:assert/strict";

const files = new Set(["/main", "/main.npdm"]);
const calls = [];
let lastPath = "";
let lastResult = 0;

globalThis.__CIVSWITCH_CORE_API__ = {
    waitMs: () => Promise.resolve(),
    allocPage: () => 0x1000n,
    prepPacket() {},
    writeStr(buffer, text) {
        lastPath = text;
    },
    writeXDesc() {},
    write32() {},
    read32: () => 0n,
    sendIPC() {
        calls.push({check: lastPath});
        lastResult = files.has(lastPath) ? 0 : 0x202;

        return 0n;
    },
    cmifReply: () => ({result: lastResult, data: 0}),
    ipcDeleteFileChecked(handle, path) {
        calls.push({delete: path});
        files.delete(path);

        return {transport: 0, result: 0};
    },
    ipcCommitChecked() {
        calls.push({commit: true});

        return {transport: 0, result: 0};
    },
    hex32: value => "0x" + (Number(value) >>> 0).toString(16).padStart(8, "0")
};

const {wipeLegacyDonorFiles} = await import("../src/core/steps/cleanup.mjs");

assert.deepEqual(await wipeLegacyDonorFiles({}),
                 {wiped: 0, errors: ["saved-handle-unavailable"]},
                 "a missing saved handle is reported instead of throwing");

const first = await wipeLegacyDonorFiles({savedHandle: 0x100});

assert.equal(first.wiped, 2, "both donor files are removed");
assert.deepEqual(first.errors, [], "and the removal has no errors");
assert.equal(files.size, 0, "the save root is clean");
assert.deepEqual(calls.filter(call => call.delete).map(call => call.delete),
                 ["/main", "/main.npdm"], "the pair is deleted in order");
assert.equal(calls.filter(call => call.commit).length, 1,
             "one commit rides the deletion");

calls.length = 0;

const second = await wipeLegacyDonorFiles({savedHandle: 0x100});

assert.equal(second.wiped, 0, "an already-clean save root skips silently");
assert.deepEqual(second.errors, []);
assert.equal(calls.filter(call => call.commit).length, 0,
             "and no empty commit is issued");

console.log("donor wipe: all checks passed");
