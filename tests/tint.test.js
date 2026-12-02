import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { applyTint, updateTint } from "../src/systems/tint.js";
import { TINTS } from "../src/config.js";

describe("tint", () => {
    it("applyTint sets a named tint with full duration", () => {
        const entity = { id: 1 };
        const tinted = applyTint(entity, TINTS.damage);
        assert.equal(tinted.tint.name, TINTS.damage);
        assert.ok(tinted.tint.remaining > 0);
        assert.equal(tinted.tint.remaining, tinted.tint.total);
    });

    it("applyTint throws on an unknown tint name", () => {
        const entity = { id: 1 };
        assert.throws(() => applyTint(entity, "sparkle"));
    });

    it("updateTint removes the tint once expired", () => {
        const tinted = applyTint({ id: 1 }, TINTS.heal);
        const expired = updateTint(tinted, tinted.tint.total + 0.1);
        assert.equal(expired.tint, undefined);
    });
});
