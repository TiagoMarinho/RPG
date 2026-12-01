import { describe, it } from "node:test";
import assert from "node:assert/strict";
import Stats from "../src/systems/Stats.js";

describe("Stats", () => {
    it("returns base values via property access", () => {
        const stats = new Stats({ damage: 10, defense: 5 });
        assert.equal(stats.damage, 10);
        assert.equal(stats.defense, 5);
    });

    it("defaults missing base stats to 0", () => {
        const stats = new Stats({ damage: 10 });
        assert.equal(stats.defense, 0);
        assert.equal(stats.maxHealth, 0);
    });

    it("applyBonus adds item stats", () => {
        const stats = new Stats({ damage: 10, defense: 0 });
        stats.applyBonus("steel_sword", { damage: 10 });
        assert.equal(stats.damage, 20);
        assert.equal(stats.defense, 0);
    });

    it("sums bonuses from multiple sources", () => {
        const stats = new Stats({ damage: 10, defense: 0 });
        stats.applyBonus("sword", { damage: 5 });
        stats.applyBonus("gloves", { damage: 3 });
        assert.equal(stats.damage, 18);
    });

    it("clearBonus removes only that source", () => {
        const stats = new Stats({ damage: 10, defense: 0 });
        stats.applyBonus("sword", { damage: 5 });
        stats.applyBonus("armor", { defense: 8 });
        stats.clearBonus("sword");
        assert.equal(stats.damage, 10);
        assert.equal(stats.defense, 8);
    });

    it("clearBonus on unknown source is a no-op", () => {
        const stats = new Stats({ damage: 10 });
        stats.clearBonus("ghost");
        assert.equal(stats.damage, 10);
    });

    it("reapplying bonus from same source overwrites, not doubles", () => {
        const stats = new Stats({ damage: 10 });
        stats.applyBonus("sword", { damage: 5 });
        stats.applyBonus("sword", { damage: 8 });
        assert.equal(stats.damage, 18);
    });

    it("emits CHANGED when a bonus increases a stat", () => {
        const stats = new Stats({ damage: 10 });
        let payload = null;
        stats.emitter.on(Stats.EVENTS.CHANGED, (p) => {
            payload = p;
        });
        stats.applyBonus("sword", { damage: 5 });
        assert.equal(payload.stat, "damage");
        assert.equal(payload.old, 10);
        assert.equal(payload.new, 15);
    });

    it("emits CHANGED when a bonus is cleared", () => {
        const stats = new Stats({ damage: 10 });
        stats.applyBonus("sword", { damage: 5 });
        let payload = null;
        stats.emitter.on(Stats.EVENTS.CHANGED, (p) => {
            payload = p;
        });
        stats.clearBonus("sword");
        assert.equal(payload.stat, "damage");
        assert.equal(payload.old, 15);
        assert.equal(payload.new, 10);
    });

    it("does not emit when value is unchanged", () => {
        const stats = new Stats({ damage: 10 });
        stats.applyBonus("sword", { damage: 5 });
        let called = false;
        stats.emitter.on(Stats.EVENTS.CHANGED, () => {
            called = true;
        });
        stats.applyBonus("sword", { damage: 5 });
        assert.ok(!called);
    });

    it("item keys that are not stats are ignored", () => {
        const stats = new Stats({ damage: 10 });
        stats.applyBonus("potion", { healing: 20, value: 30 });
        assert.equal(stats.damage, 10);
    });
});
