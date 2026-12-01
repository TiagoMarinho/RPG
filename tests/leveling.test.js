import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    makeLeveling,
    levelOf,
    gainExperience,
} from "../src/systems/leveling.js";

const base = {
    experience: 0,
    experiencePerLevel: 1000,
    minLevel: 1,
    maxLevel: 100,
};
const lv = (overrides = {}) => makeLeveling({ ...base, ...overrides });

describe("leveling", () => {
    it("starts at min level with zero experience", () => {
        assert.equal(levelOf(lv()), 1);
    });

    it("level is derived from experience", () => {
        assert.equal(levelOf(lv({ experience: 1000 })), 2);
    });

    it("gainExperience adds to experience", () => {
        assert.equal(gainExperience(lv(), 500).experience, 500);
    });

    it("level does not exceed max level", () => {
        assert.equal(levelOf(lv({ experience: 1_000_000 })), 100);
    });

    it("does not mutate the original", () => {
        const l = lv();
        gainExperience(l, 500);
        assert.equal(l.experience, 0);
    });
});
