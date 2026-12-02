import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    makeStats,
    resolveStat,
    applyBonus,
    clearBonus,
} from "../src/systems/stats.js";

describe("stats", () => {
    it("defaults missing base stats to 0", () => {
        const stats = makeStats({ damage: 10 });
        assert.equal(resolveStat(stats, "damage"), 10);
        assert.equal(resolveStat(stats, "defense"), 0);
    });

    it("defaults attackSpeed to a neutral 1", () => {
        const stats = makeStats({});
        assert.equal(resolveStat(stats, "attackSpeed"), 1);
    });

    it("resolveStat sums base and bonuses", () => {
        const stats = makeStats({ defense: 5 });
        const withBonus = applyBonus(stats, "weapon", { defense: 3 });
        assert.equal(resolveStat(withBonus, "defense"), 8);
    });

    it("applyBonus does not mutate the original", () => {
        const stats = makeStats({ defense: 5 });
        applyBonus(stats, "weapon", { defense: 3 });
        assert.equal(resolveStat(stats, "defense"), 5);
    });

    it("clearBonus removes a source's bonus", () => {
        const stats = makeStats({ defense: 5 });
        const withBonus = applyBonus(stats, "weapon", { defense: 3 });
        const cleared = clearBonus(withBonus, "weapon");
        assert.equal(resolveStat(cleared, "defense"), 5);
    });

    it("multiple bonus sources stack", () => {
        const stats = makeStats({ damage: 10 });
        const a = applyBonus(stats, "w", { damage: 5 });
        const b = applyBonus(a, "a", { damage: 7 });
        assert.equal(resolveStat(b, "damage"), 22);
    });

    it("bonus only picks up known stat keys", () => {
        const stats = makeStats({});
        const withBonus = applyBonus(stats, "x", {
            damage: 4,
            miningPower: 9,
            value: 100,
        });
        assert.equal(resolveStat(withBonus, "damage"), 4);
    });

    it("resolveStat throws on an unknown stat key", () => {
        const stats = makeStats({});
        assert.throws(() => resolveStat(stats, "damge"));
    });
});
