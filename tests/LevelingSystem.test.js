import { describe, it } from "node:test";
import assert from "node:assert/strict";
import LevelingSystem from "../src/systems/LevelingSystem.js";

describe("LevelingSystem", () => {
    it("starts at minimum level with zero experience", () => {
        const ls = new LevelingSystem();
        assert.equal(ls.level, 1);
        assert.equal(ls.experience, 0);
    });

    it("computes level from experience", () => {
        const ls = new LevelingSystem(1000, 1, 100);
        ls.experience = 2500;
        assert.equal(ls.level, 3);
    });

    it("computes experience from level", () => {
        const ls = new LevelingSystem(1000, 1, 100);
        assert.equal(ls.getExperienceFromLevel(5), 4000);
    });

    it("clamps to maximum level", () => {
        const ls = new LevelingSystem(1000, 1, 10);
        ls.experience = 999999;
        assert.equal(ls.level, 10);
    });

    it("emits LEVEL_CHANGED when level increases", () => {
        const ls = new LevelingSystem(1000, 1, 100);
        let payload = null;
        ls.emitter.on(LevelingSystem.EVENTS.LEVEL_CHANGED, (p) => {
            payload = p;
        });
        ls.experience = 1500;
        assert.equal(payload.oldLevel, 1);
        assert.equal(payload.newLevel, 2);
    });

    it("does not emit when level stays the same", () => {
        const ls = new LevelingSystem(1000, 1, 100);
        let called = false;
        ls.emitter.on(LevelingSystem.EVENTS.LEVEL_CHANGED, () => {
            called = true;
        });
        ls.experience = 500;
        assert.ok(!called);
    });

    it("supports custom experience per level", () => {
        const ls = new LevelingSystem(200, 1, 100);
        ls.experience = 600;
        assert.equal(ls.level, 4);
    });
});
