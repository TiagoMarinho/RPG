import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { makeHealth, addAmount, removeAmount, clampToMax, isDead } from "../src/systems/health.js";

describe("health", () => {
    it("creates a pool with given amount", () => {
        assert.deepEqual(makeHealth(100), { amount: 100 });
    });

    it("addAmount increases amount", () => {
        assert.equal(addAmount({ amount: 50 }, 20).amount, 70);
    });

    it("removeAmount decreases amount", () => {
        assert.equal(removeAmount({ amount: 50 }, 20).amount, 30);
    });

    it("removeAmount does not go below zero", () => {
        assert.equal(removeAmount({ amount: 10 }, 50).amount, 0);
    });

    it("clampToMax caps at max and floors at 0", () => {
        assert.equal(clampToMax({ amount: 150 }, 100).amount, 100);
        assert.equal(clampToMax({ amount: -5 }, 100).amount, 0);
    });

    it("isDead is true at zero", () => {
        assert.ok(isDead({ amount: 0 }));
        assert.ok(!isDead({ amount: 1 }));
    });

    it("does not mutate the original", () => {
        const h = { amount: 50 };
        removeAmount(h, 20);
        assert.equal(h.amount, 50);
    });
});
