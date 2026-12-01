import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { applyMitigation, isDead } from "../src/systems/damage.js";

describe("damage", () => {
    it("mitigates damage by defense", () => {
        assert.equal(applyMitigation(20, 5), 15);
    });

    it("does not go below zero", () => {
        assert.equal(applyMitigation(10, 30), 0);
    });

    it("defaults defense to 0", () => {
        assert.equal(applyMitigation(10), 10);
    });

    it("isDead is true when health pool is empty", () => {
        assert.ok(isDead({ health: { amount: 0 } }));
        assert.ok(!isDead({ health: { amount: 1 } }));
    });
});
