import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { applyTint, updateTint } from "../src/systems/tint.js";

describe("tint", () => {
    it("applyTint sets a named tint with full duration", () => {
        const entity = { id: 1 };
        const tinted = applyTint(entity, "damage");
        assert.equal(tinted.tint.name, "damage");
        assert.ok(tinted.tint.remaining > 0);
        assert.equal(tinted.tint.remaining, tinted.tint.total);
    });

    it("applyTint throws on an unknown tint name", () => {
        const entity = { id: 1 };
        assert.throws(() => applyTint(entity, "sparkle"));
    });

    it("updateTint removes the tint once expired", () => {
        const tinted = applyTint({ id: 1 }, "heal");
        const expired = updateTint(tinted, tinted.tint.total + 0.1);
        assert.equal(expired.tint, undefined);
    });
});
