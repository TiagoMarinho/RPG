import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { applyPlayerInput } from "../src/playerControl.js";
import { makeWorld, addEntity } from "../src/world.js";
import { makeCharacter } from "../src/entities/character.js";

const input = (overrides = {}) => ({
    moveUp: { down: false, justPressed: false },
    moveLeft: { down: false, justPressed: false },
    moveDown: { down: false, justPressed: false },
    moveRight: { down: false, justPressed: false },
    attack: { down: false, justPressed: false },
    ...overrides,
});

describe("applyPlayerInput", () => {
    it("moves the character when a direction is held and timer allows", () => {
        const character = makeCharacter({ x: 5, y: 5 });
        const world = addEntity(makeWorld(), character);
        const { world: next } = applyPlayerInput(
            world,
            input({ moveRight: { down: true } }),
            0.1,
            0,
            character.id,
        );
        assert.equal(next.entities[0].position.x, 6);
    });

    it("does not move while the move timer is active", () => {
        const character = makeCharacter({ x: 5, y: 5 });
        const world = addEntity(makeWorld(), character);
        const { world: next, moveTimer } = applyPlayerInput(
            world,
            input({ moveRight: { down: true } }),
            0.05,
            0.1,
            character.id,
        );
        assert.equal(next.entities[0].position.x, 5);
        assert.ok(moveTimer < 0.1);
    });

    it("attacks on justPressed", () => {
        const character = makeCharacter({
            x: 5,
            y: 5,
            baseStats: { damage: 10 },
        });
        const world = addEntity(makeWorld(), character);
        const { world: next } = applyPlayerInput(
            world,
            input({ attack: { justPressed: true } }),
            0.1,
            0,
            character.id,
        );
        // No target in range: mana unchanged (attack skill manaCost 5, no cast)
        assert.equal(next.entities[0].mana.amount, character.mana.amount);
    });

    it("does not mutate the original world", () => {
        const character = makeCharacter({ x: 5, y: 5 });
        const world = addEntity(makeWorld(), character);
        applyPlayerInput(
            world,
            input({ moveRight: { down: true } }),
            0.1,
            0,
            character.id,
        );
        assert.equal(world.entities[0].position.x, 5);
    });
});
