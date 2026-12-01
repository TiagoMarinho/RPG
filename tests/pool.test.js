import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { makePool, add, remove, clampToMax } from "../src/systems/pool.js";

describe("pool", () => {
    it("creates a pool with given amount", () => {
        assert.deepEqual(makePool(100), { amount: 100 });
    });

    it("add increases amount", () => {
        assert.equal(add({ amount: 50 }, 20).amount, 70);
    });

    it("remove decreases amount", () => {
        assert.equal(remove({ amount: 50 }, 20).amount, 30);
    });

    it("remove does not go below zero", () => {
        assert.equal(remove({ amount: 10 }, 50).amount, 0);
    });

    it("clampToMax caps at max and floors at 0", () => {
        assert.equal(clampToMax({ amount: 150 }, 100).amount, 100);
        assert.equal(clampToMax({ amount: -5 }, 100).amount, 0);
    });

    it("does not mutate the original", () => {
        const p = { amount: 50 };
        remove(p, 20);
        assert.equal(p.amount, 50);
    });
});
