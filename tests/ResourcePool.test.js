import { describe, it } from "node:test";
import assert from "node:assert/strict";
import ResourcePool from "../src/systems/ResourcePool.js";

describe("ResourcePool", () => {
    it("starts full by default", () => {
        const pool = new ResourcePool(100);
        assert.equal(pool.amount, 100);
        assert.equal(pool.max, 100);
        assert.ok(pool.isFull());
        assert.ok(!pool.isEmpty());
    });

    it("accepts a custom initial value", () => {
        const pool = new ResourcePool(100, 0, 50);
        assert.equal(pool.amount, 50);
    });

    it("clamps amount to max", () => {
        const pool = new ResourcePool(10);
        pool.amount = 999;
        assert.equal(pool.amount, 10);
    });

    it("clamps amount to min", () => {
        const pool = new ResourcePool(100, 20);
        pool.amount = 0;
        assert.equal(pool.amount, 20);
    });

    it("add returns the actual amount added", () => {
        const pool = new ResourcePool(100, 0, 95);
        const added = pool.add(10);
        assert.equal(added, 5);
        assert.equal(pool.amount, 100);
    });

    it("remove returns the actual amount removed", () => {
        const pool = new ResourcePool(100, 0, 5);
        const removed = pool.remove(10);
        assert.equal(removed, 5);
        assert.equal(pool.amount, 0);
    });

    it("remove respects min", () => {
        const pool = new ResourcePool(100, 30, 50);
        pool.remove(100);
        assert.equal(pool.amount, 30);
        assert.ok(pool.isEmpty());
    });

    it("fill sets amount to max", () => {
        const pool = new ResourcePool(100, 0, 0);
        pool.fill();
        assert.equal(pool.amount, 100);
    });

    it("drain sets amount to min", () => {
        const pool = new ResourcePool(100, 10, 100);
        pool.drain();
        assert.equal(pool.amount, 10);
    });

    it("scaling max preserves ratio", () => {
        const pool = new ResourcePool(100, 0, 50);
        pool.max = 200;
        assert.equal(pool.amount, 100);
        assert.equal(pool.max, 200);
    });

    it("emits POOL_CHANGED on amount change", () => {
        const pool = new ResourcePool(100);
        let payload = null;
        pool.emitter.on(ResourcePool.EVENTS.POOL_CHANGED, (p) => {
            payload = p;
        });
        pool.amount = 70;
        assert.equal(payload.oldAmount, 100);
        assert.equal(payload.newAmount, 70);
    });

    it("does not emit when amount is unchanged", () => {
        const pool = new ResourcePool(100);
        let called = false;
        pool.emitter.on(ResourcePool.EVENTS.POOL_CHANGED, () => {
            called = true;
        });
        pool.amount = 100;
        assert.ok(!called);
    });
});
