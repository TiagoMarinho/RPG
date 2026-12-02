import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { applyPlayerInput } from "../src/playerControl.js";
import { makeWorld, addEntity } from "../src/world.js";
import { makeCharacter } from "../src/entities/character.js";
import { makeMap } from "../src/systems/map.js";
import { KINDS } from "../src/config.js";

const input = (overrides = {}) => ({
    moveUp: { down: false, justPressed: false },
    moveLeft: { down: false, justPressed: false },
    moveDown: { down: false, justPressed: false },
    moveRight: { down: false, justPressed: false },
    attack: { down: false, justPressed: false },
    ...overrides,
});

describe("applyPlayerInput", () => {
    it("moves after accumulator reaches interval", () => {
        const character = makeCharacter({ x: 5, y: 5 });
        let world = addEntity(makeWorld(), character);
        world = { ...world, map: makeMap() };

        let acc = 0;
        for (let i = 0; i < 10; i++) {
            const result = applyPlayerInput(
                world,
                input({ moveRight: { down: true } }),
                0.05,
                acc,
                character.id,
            );
            world = result.world;
            acc = result.moveAccumulator;
        }
        assert.equal(world.entities[0].position.x, 7);
    });

    it("does not move before accumulator reaches interval", () => {
        const character = makeCharacter({ x: 5, y: 5 });
        let world = addEntity(makeWorld(), character);
        world = { ...world, map: makeMap() };
        const { world: next } = applyPlayerInput(
            world,
            input({ moveRight: { down: true } }),
            0.05,
            0,
            character.id,
        );
        assert.equal(next.entities[0].position.x, 5);
    });

    it("taps a direction key to move one step", () => {
        const character = makeCharacter({ x: 5, y: 5 });
        let world = addEntity(makeWorld(), character);
        world = { ...world, map: makeMap() };
        const { world: next } = applyPlayerInput(
            world,
            input({ moveRight: { down: true, justPressed: true } }),
            0.016,
            0,
            character.id,
        );
        assert.equal(next.entities[0].position.x, 6);
    });

    it("resets accumulator when no direction is held", () => {
        const character = makeCharacter({ x: 5, y: 5 });
        let world = addEntity(makeWorld(), character);
        world = { ...world, map: makeMap() };
        const { moveAccumulator } = applyPlayerInput(
            world,
            input({}),
            0.05,
            0.1,
            character.id,
        );
        assert.equal(moveAccumulator, 0);
    });

    it("keeps accumulating when adding a diagonal component", () => {
        const character = makeCharacter({ x: 5, y: 5 });
        let world = addEntity(makeWorld(), character);
        world = { ...world, map: makeMap() };

        let acc = 0.2;
        const result = applyPlayerInput(
            world,
            input({ moveRight: { down: true }, moveDown: { down: true } }),
            0.05,
            acc,
            character.id,
        );
        assert.equal(result.world.entities[0].position.x, 6);
        assert.equal(result.world.entities[0].position.y, 6);
    });

    it("does not move into a tile occupied by another entity", () => {
        const character = makeCharacter({ x: 5, y: 5 });
        const enemy = {
            id: 99,
            kind: KINDS.enemy,
            position: { x: 6, y: 5 },
            health: { amount: 10 },
        };
        let world = addEntity(makeWorld(), character);
        world = addEntity(world, enemy);
        world = { ...world, map: makeMap() };
        const { world: next } = applyPlayerInput(
            world,
            input({ moveRight: { down: true, justPressed: true } }),
            0.016,
            0,
            character.id,
        );
        assert.equal(
            next.entities.find((e) => e.id === character.id).position.x,
            5,
        );
    });

    it("attacks on justPressed and spends mana even with no target", () => {
        const character = makeCharacter({
            x: 5,
            y: 5,
            baseStats: { damage: 10 },
        });
        let world = addEntity(makeWorld(), character);
        world = { ...world, map: makeMap() };
        const { world: next } = applyPlayerInput(
            world,
            input({ attack: { justPressed: true } }),
            0.1,
            0,
            character.id,
        );
        assert.equal(next.entities[0].mana.amount, character.mana.amount - 5);
    });

    it("does not mutate the original world", () => {
        const character = makeCharacter({ x: 5, y: 5 });
        let world = addEntity(makeWorld(), character);
        world = { ...world, map: makeMap() };
        applyPlayerInput(
            world,
            input({ moveRight: { down: true } }),
            0.2,
            0,
            character.id,
        );
        assert.equal(world.entities[0].position.x, 5);
    });
});
