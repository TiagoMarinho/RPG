import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { relationBetween, isHostile } from "../src/systems/faction.js";
import { RELATION_VALUES, FACTIONS } from "../src/config.js";

const relations = {
    default: RELATION_VALUES.neutral,
    pairs: {
        [`${FACTIONS.enemy}|${FACTIONS.player}`]: RELATION_VALUES.hostile,
    },
};

describe("faction", () => {
    it("returns the configured relation for a known pair", () => {
        assert.equal(
            relationBetween(relations, FACTIONS.player, FACTIONS.enemy),
            RELATION_VALUES.hostile,
        );
        assert.equal(
            relationBetween(relations, FACTIONS.enemy, FACTIONS.player),
            RELATION_VALUES.hostile,
        );
    });

    it("falls back to the default for unknown pairs", () => {
        assert.equal(
            relationBetween(relations, FACTIONS.player, "merchant"),
            RELATION_VALUES.neutral,
        );
    });

    it("is neutral within the same faction", () => {
        assert.equal(
            relationBetween(relations, FACTIONS.enemy, FACTIONS.enemy),
            RELATION_VALUES.neutral,
        );
    });

    it("isHostile is true only for hostile relations", () => {
        assert.equal(
            isHostile(relations, FACTIONS.player, FACTIONS.enemy),
            true,
        );
        assert.equal(isHostile(relations, FACTIONS.player, "merchant"), false);
        assert.equal(
            isHostile(relations, FACTIONS.enemy, FACTIONS.enemy),
            false,
        );
    });

    it("treats missing factions as neutral", () => {
        assert.equal(isHostile(relations, undefined, FACTIONS.enemy), false);
        assert.equal(
            relationBetween(relations, undefined, FACTIONS.player),
            RELATION_VALUES.neutral,
        );
    });
});
