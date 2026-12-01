import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { makeWorld, addEntity, updateWorld } from "../src/world.js";
import { makeCharacter } from "../src/entities/character.js";
import { makeEnemy } from "../src/entities/enemy.js";

describe("world", () => {
    it("makeWorld starts with given entities", () => {
        const world = makeWorld();
        assert.deepEqual(world.entities, []);
    });

    it("addEntity appends without mutating", () => {
        const world = makeWorld();
        const c = makeCharacter();
        const newWorld = addEntity(world, c);
        assert.equal(newWorld.entities.length, 1);
        assert.equal(world.entities.length, 0);
    });

    it("enemy attacks a character in range", () => {
        let world = makeWorld();
        const character = makeCharacter({
            x: 5,
            y: 5,
            baseStats: { maxHealth: 100 },
        });
        const enemy = makeEnemy({ x: 6, y: 5, health: 30 });
        world = addEntity(addEntity(world, character), enemy);

        const next = updateWorld(world, 0.1);
        const nextCharacter = next.entities.find((e) => e.id === character.id);
        assert.ok(nextCharacter.health.amount < 100);
    });

    it("character regens health over time", () => {
        let world = makeWorld();
        const character = makeCharacter({
            baseStats: { maxHealth: 100, healthRegen: 10 },
        });
        character.health = { amount: 50 };
        world = addEntity(world, character);

        const next = updateWorld(world, 1);
        const nextCharacter = next.entities.find((e) => e.id === character.id);
        assert.equal(nextCharacter.health.amount, 60);
    });

    it("regen does not exceed max health", () => {
        let world = makeWorld();
        const character = makeCharacter({
            baseStats: { maxHealth: 100, healthRegen: 10 },
        });
        character.health = { amount: 99 };
        world = addEntity(world, character);

        const next = updateWorld(world, 1);
        const nextCharacter = next.entities.find((e) => e.id === character.id);
        assert.equal(nextCharacter.health.amount, 100);
    });

    it("removes dead entities", () => {
        let world = makeWorld();
        const enemy = makeEnemy({ health: 1 });
        enemy.health = { amount: 0 };
        world = addEntity(world, enemy);

        const next = updateWorld(world, 0.1);
        assert.equal(next.entities.length, 0);
    });

    it("updateWorld does not mutate the original world", () => {
        let world = makeWorld();
        const character = makeCharacter({ x: 5, y: 5 });
        const enemy = makeEnemy({ x: 6, y: 5 });
        world = addEntity(addEntity(world, character), enemy);
        const originalHealth = world.entities.find(
            (e) => e.kind === "character",
        ).health.amount;

        updateWorld(world, 0.1);
        assert.equal(
            world.entities.find((e) => e.kind === "character").health.amount,
            originalHealth,
        );
    });
});
