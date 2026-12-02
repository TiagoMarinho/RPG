import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    perceive,
    stepToward,
    canAttack,
    randomNeighbor,
} from "../src/systems/enemyAI.js";
import { chebyshev } from "../src/systems/distance.js";
import { makeMap } from "../src/systems/map.js";
import { KINDS, FACTIONS } from "../src/config.js";

const makeEntity = (x, y, kind = KINDS.enemy, extras = {}) => ({
    id: kind === KINDS.enemy ? 1 : 2,
    kind,
    faction: kind === KINDS.enemy ? FACTIONS.enemy : FACTIONS.player,
    position: { x, y },
    health: { amount: 50 },
    ...extras,
});

const makeWorld = (entities) => {
    const index = new Map();
    for (const e of entities) index.set(`${e.position.x},${e.position.y}`, e);
    return {
        entities,
        index,
        map: makeMap(),
    };
};

describe("chebyshev", () => {
    it("computes max of abs deltas", () => {
        assert.equal(chebyshev({ x: 0, y: 0 }, { x: 3, y: 1 }), 3);
        assert.equal(chebyshev({ x: 5, y: 5 }, { x: 5, y: 5 }), 0);
    });
});

describe("perceive", () => {
    it("returns the player if within sight range", () => {
        const enemy = makeEntity(5, 5, KINDS.enemy);
        const player = makeEntity(8, 6, KINDS.character);
        const world = makeWorld([enemy, player]);
        const target = perceive(enemy, world, 8);
        assert.equal(target.id, player.id);
    });

    it("returns null if player is out of range", () => {
        const enemy = makeEntity(5, 5, KINDS.enemy);
        const player = makeEntity(20, 20, KINDS.character);
        const world = makeWorld([enemy, player]);
        const target = perceive(enemy, world, 8);
        assert.equal(target, null);
    });

    it("returns null if no hostile entity exists", () => {
        const enemy = makeEntity(5, 5, KINDS.enemy);
        const world = makeWorld([enemy]);
        const target = perceive(enemy, world, 8);
        assert.equal(target, null);
    });

    it("ignores entities of a non-hostile faction", () => {
        const enemy = makeEntity(5, 5, KINDS.enemy);
        const ally = makeEntity(6, 5, KINDS.character, {
            faction: FACTIONS.enemy,
        });
        const world = makeWorld([enemy, ally]);
        const target = perceive(enemy, world, 8);
        assert.equal(target, null);
    });
});

describe("stepToward", () => {
    it("moves one tile in each axis toward the target", () => {
        const from = { x: 5, y: 5 };
        const to = { x: 8, y: 3 };
        const next = stepToward(from, to);
        assert.deepEqual(next, { x: 6, y: 4 });
    });

    it("returns same position if already at target", () => {
        const pos = { x: 5, y: 5 };
        const next = stepToward(pos, pos);
        assert.deepEqual(next, pos);
    });

    it("handles negative direction", () => {
        const from = { x: 5, y: 5 };
        const to = { x: 2, y: 7 };
        const next = stepToward(from, to);
        assert.deepEqual(next, { x: 4, y: 6 });
    });
});

describe("canAttack", () => {
    it("returns true when within range", () => {
        const enemy = makeEntity(5, 5, KINDS.enemy);
        const target = makeEntity(6, 5, KINDS.character);
        assert.equal(canAttack(enemy, target, 1), true);
    });

    it("returns false when out of range", () => {
        const enemy = makeEntity(5, 5, KINDS.enemy);
        const target = makeEntity(8, 5, KINDS.character);
        assert.equal(canAttack(enemy, target, 1), false);
    });

    it("includes diagonal neighbors for range 1", () => {
        const enemy = makeEntity(5, 5, KINDS.enemy);
        const target = makeEntity(6, 6, KINDS.character);
        assert.equal(canAttack(enemy, target, 1), true);
    });
});

describe("randomNeighbor", () => {
    it("returns a walkable unoccupied neighbor", () => {
        const enemy = makeEntity(5, 5, KINDS.enemy);
        const world = makeWorld([enemy]);
        const next = randomNeighbor(enemy, world);
        assert.ok(next);
        assert.equal(chebyshev(enemy.position, next), 1);
    });

    it("returns null when surrounded", () => {
        const enemy = makeEntity(5, 5, KINDS.enemy);
        const blockers = [
            makeEntity(5, 4, KINDS.enemy, { id: 10 }),
            makeEntity(4, 5, KINDS.enemy, { id: 11 }),
            makeEntity(5, 6, KINDS.enemy, { id: 12 }),
            makeEntity(6, 5, KINDS.enemy, { id: 13 }),
        ];
        const world = makeWorld([enemy, ...blockers]);
        const next = randomNeighbor(enemy, world);
        assert.equal(next, null);
    });
});
