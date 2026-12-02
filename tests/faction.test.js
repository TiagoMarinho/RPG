import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { relationBetween, isHostile } from "../src/systems/faction.js";

const relations = {
    default: "neutral",
    pairs: { "enemy|player": "hostile" },
};

describe("faction", () => {
    it("returns the configured relation for a known pair", () => {
        assert.equal(relationBetween(relations, "player", "enemy"), "hostile");
        assert.equal(relationBetween(relations, "enemy", "player"), "hostile");
    });

    it("falls back to the default for unknown pairs", () => {
        assert.equal(
            relationBetween(relations, "player", "merchant"),
            "neutral",
        );
    });

    it("is neutral within the same faction", () => {
        assert.equal(relationBetween(relations, "enemy", "enemy"), "neutral");
    });

    it("isHostile is true only for hostile relations", () => {
        assert.equal(isHostile(relations, "player", "enemy"), true);
        assert.equal(isHostile(relations, "player", "merchant"), false);
        assert.equal(isHostile(relations, "enemy", "enemy"), false);
    });

    it("treats missing factions as neutral", () => {
        assert.equal(isHostile(relations, undefined, "enemy"), false);
        assert.equal(
            relationBetween(relations, undefined, "player"),
            "neutral",
        );
    });
});
