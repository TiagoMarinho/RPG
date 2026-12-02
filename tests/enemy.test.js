import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { makeEnemy, updateEnemy } from "../src/entities/enemy.js";
import { makeCharacter } from "../src/entities/character.js";
import { makeWorld, addEntity } from "../src/world.js";
import { makeMap } from "../src/systems/map.js";
import { AI_STATES, INDICATOR_TYPES } from "../src/config.js";

const worldWith = (...entities) => {
    let world = makeWorld();
    world = { ...world, map: makeMap() };
    for (const e of entities) world = addEntity(world, e);
    return world;
};

describe("enemy indicator transitions", () => {
    it("shows an alert indicator when it first notices a target", () => {
        const enemy = makeEnemy({ x: 5, y: 5 });
        const player = makeCharacter({ x: 6, y: 5 });
        const world = worldWith(enemy, player);

        const { entity } = updateEnemy(enemy, 0.1, world);
        assert.ok(
            entity.indicators.some((i) => i.type === INDICATOR_TYPES.alert),
        );
    });

    it("does not re-alert while already hunting", () => {
        const enemy = makeEnemy({ x: 5, y: 5 });
        enemy.ai.state = AI_STATES.chase;
        const player = makeCharacter({ x: 6, y: 5 });
        const world = worldWith(enemy, player);

        const { entity } = updateEnemy(enemy, 0.1, world);
        assert.ok(
            !entity.indicators?.some((i) => i.type === INDICATOR_TYPES.alert),
        );
    });

    it("shows a lost indicator when it loses its target", () => {
        const enemy = makeEnemy({ x: 5, y: 5 });
        enemy.ai.state = AI_STATES.chase;
        // no player in the world -> perceive returns null
        const world = worldWith(enemy);

        const { entity } = updateEnemy(enemy, 0.1, world);
        assert.ok(
            entity.indicators.some((i) => i.type === INDICATOR_TYPES.lost),
        );
        assert.equal(entity.ai.state, AI_STATES.lost);
    });

    it("does not show lost when it was never hunting", () => {
        const enemy = makeEnemy({ x: 5, y: 5 });
        enemy.ai.state = AI_STATES.wander;
        const world = worldWith(enemy);

        const { entity } = updateEnemy(enemy, 0.1, world);
        assert.ok(
            !entity.indicators?.some((i) => i.type === INDICATOR_TYPES.lost),
        );
    });

    it("recovers from lost back to wander", () => {
        const enemy = makeEnemy({ x: 5, y: 5 });
        enemy.ai.state = AI_STATES.lost;
        const world = worldWith(enemy);

        const { entity } = updateEnemy(enemy, 0.1, world);
        assert.equal(entity.ai.state, AI_STATES.wander);
        assert.ok(
            !entity.indicators?.some((i) => i.type === INDICATOR_TYPES.lost),
        );
    });

    it("does not re-alert when re-engaging from lost", () => {
        const enemy = makeEnemy({ x: 5, y: 5 });
        enemy.ai.state = AI_STATES.lost;
        const player = makeCharacter({ x: 6, y: 5 });
        const world = worldWith(enemy, player);

        const { entity } = updateEnemy(enemy, 0.1, world);
        assert.ok(
            !entity.indicators?.some((i) => i.type === INDICATOR_TYPES.alert),
        );
    });
});
