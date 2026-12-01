import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { makeHealth, addHealth, removeHealth, isDead } from "../src/systems/health.js";

describe("health", () => {
    it("creates health with given amount", () => {
        assert.deepEqual(makeHealth(100), { amount: 100 });
    });

    it("addHealth increases amount", () => {
        assert.equal(addHealth({ amount: 50 }, 20).amount, 70);
    });

    it("removeHealth decreases amount", () => {
        assert.equal(removeHealth({ amount: 50 }, 20).amount, 30);
    });

    it("removeHealth does not go below zero", () => {
        assert.equal(removeHealth({ amount: 10 }, 50).amount, 0);
    });

    it("isDead is true at zero", () => {
        assert.ok(isDead({ amount: 0 }));
        assert.ok(!isDead({ amount: 1 }));
    });

    it("does not mutate the original", () => {
        const h = { amount: 50 };
        removeHealth(h, 20);
        assert.equal(h.amount, 50);
    });
});
