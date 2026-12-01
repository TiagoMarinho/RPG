import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    makeLeveling,
    levelOf,
    gainExperience,
} from "../src/systems/leveling.js";

describe("leveling", () => {
    it("starts at min level with zero experience", () => {
        const leveling = makeLeveling();
        assert.equal(levelOf(leveling), 1);
    });

    it("level is derived from experience", () => {
        const leveling = makeLeveling({
            experience: 1000,
            experiencePerLevel: 1000,
        });
        assert.equal(levelOf(leveling), 2);
    });

    it("gainExperience adds to experience", () => {
        const leveling = makeLeveling();
        const gained = gainExperience(leveling, 500);
        assert.equal(gained.experience, 500);
    });

    it("level does not exceed max level", () => {
        const leveling = makeLeveling({ experience: 1_000_000, maxLevel: 100 });
        assert.equal(levelOf(leveling), 100);
    });

    it("does not mutate the original", () => {
        const leveling = makeLeveling();
        gainExperience(leveling, 500);
        assert.equal(leveling.experience, 0);
    });
});
