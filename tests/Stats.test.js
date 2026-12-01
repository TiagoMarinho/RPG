import { describe, it } from "node:test";
import assert from "node:assert/strict";
import Stats from "../src/systems/Stats.js";

describe("Stats", () => {
    it("returns base values", () => {
        const stats = new Stats({ damage: 10, defense: 5 });
        assert.equal(stats.get("damage"), 10);
        assert.equal(stats.get("defense"), 5);
    });

    it("returns 0 for unknown stats", () => {
        const stats = new Stats({ damage: 10 });
        assert.equal(stats.get("speed"), 0);
    });

    it("adds a single bonus", () => {
        const stats = new Stats({ damage: 10 });
        stats.setBonus("sword", "damage", 5);
        assert.equal(stats.get("damage"), 15);
    });

    it("sums multiple bonuses from different sources", () => {
        const stats = new Stats({ damage: 10 });
        stats.setBonus("sword", "damage", 5);
        stats.setBonus("gloves", "damage", 3);
        assert.equal(stats.get("damage"), 18);
    });

    it("clearing a bonus removes only that source", () => {
        const stats = new Stats({ damage: 10 });
        stats.setBonus("sword", "damage", 5);
        stats.setBonus("gloves", "damage", 3);
        stats.clearBonus("sword");
        assert.equal(stats.get("damage"), 13);
    });

    it("clearing a non-existent bonus is a no-op", () => {
        const stats = new Stats({ damage: 10 });
        stats.clearBonus("ghost");
        assert.equal(stats.get("damage"), 10);
    });

    it("setBase updates the base value", () => {
        const stats = new Stats({ maxHealth: 100 });
        stats.setBase("maxHealth", 150);
        assert.equal(stats.get("maxHealth"), 150);
    });

    it("getAll returns combined values", () => {
        const stats = new Stats({ damage: 10, defense: 0 });
        stats.setBonus("armor", "defense", 8);
        const all = stats.getAll();
        assert.equal(all.damage, 10);
        assert.equal(all.defense, 8);
    });

    it("emits CHANGED when a bonus is added", () => {
        const stats = new Stats({ damage: 10 });
        let payload = null;
        stats.emitter.on(Stats.EVENTS.CHANGED, (p) => {
            payload = p;
        });
        stats.setBonus("sword", "damage", 5);
        assert.equal(payload.stat, "damage");
        assert.equal(payload.old, 10);
        assert.equal(payload.new, 15);
    });

    it("emits CHANGED when a bonus is cleared", () => {
        const stats = new Stats({ damage: 10 });
        stats.setBonus("sword", "damage", 5);
        let payload = null;
        stats.emitter.on(Stats.EVENTS.CHANGED, (p) => {
            payload = p;
        });
        stats.clearBonus("sword");
        assert.equal(payload.stat, "damage");
        assert.equal(payload.old, 15);
        assert.equal(payload.new, 10);
    });

    it("does not emit when bonus value is unchanged", () => {
        const stats = new Stats({ damage: 10 });
        stats.setBonus("sword", "damage", 5);
        let called = false;
        stats.emitter.on(Stats.EVENTS.CHANGED, () => {
            called = true;
        });
        stats.setBonus("sword", "damage", 5);
        assert.ok(!called);
    });
});
