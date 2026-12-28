/*
 * Host-side test for the payload splice in the persistent stage. `injectPayload` used to go
 * through `String.prototype.replace`, which substitutes `$&`, `$'`, dollar-backtick and `$$` in
 * the replacement: a minified chain carries `$&0xffffffffn`, so the installed stage eval'd a
 * payload with the loader anchor spliced into an expression (SyntaxError on the console).
 */

import assert from "node:assert/strict";
import {extractStageDecoder, injectPayload, normalizeText} from "./persist-build.mjs";

const ANCHOR = "            let setupFails = 0;";
const core = "before(async function() {" + ANCHOR + "while(true){}})();after";

/* Every pattern `replace` would substitute, in one payload. */
const payload = "const $=1;const a=$&0xffffffffn,b$`c,d$'e,f$$g,$1h;";

const injected = injectPayload(core, payload);

/* The payload text survives verbatim, inside the eval its entry wraps it in. */
assert.ok(injected.includes(JSON.stringify(payload + "\n//# sourceURL=CivSwitchFS-payload.js")));
assert.ok(injected.startsWith("before(async function() {"));
assert.ok(injected.endsWith(ANCHOR + "while(true){}})();after"));
assert.equal(injected.split(ANCHOR).length, 2);

/* The anchor has to be found exactly once: zero or two both refuse the build. */
assert.throws(() => injectPayload("no anchor here", payload), /anchor is ambiguous/);
assert.throws(() => injectPayload(core + ANCHOR, payload), /anchor is ambiguous/);

/*
 * Windows checkouts turn text files into CRLF. The decoder and the generated stage must still
 * come out byte-identical to the LF build, so CRLF never reaches a literal newline search or
 * changes the stage hash between Windows and Linux.
 */
const lfSource = "const DECODER = `\nfunction B64(){return out;\n}\n`;\n";
const crlfSource = lfSource.replace(/\n/g, "\r\n");

assert.equal(normalizeText(crlfSource), lfSource);
assert.equal(extractStageDecoder(crlfSource), extractStageDecoder(lfSource));
assert.ok(!extractStageDecoder(crlfSource).includes("\r"));
assert.throws(() => extractStageDecoder("no decoder here"), /Stage decoder not found/);
