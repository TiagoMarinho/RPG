import { updateSkill } from "./systems/skills.js";
import { isDead } from "./systems/damage.js";
import { updateTint } from "./systems/tint.js";
import { buildIndex } from "./systems/spatial.js";
import { updateCharacter } from "./entities/character.js";
import { updateEnemy } from "./entities/enemy.js";

const UPDATERS = {
    character: updateCharacter,
    enemy: updateEnemy,
};

export const makeWorld = (entities = []) => ({
    entities,
    index: buildIndex(entities),
});

export const addEntity = (world, entity) => {
    const entities = [...world.entities, entity];
    return { ...world, entities, index: buildIndex(entities) };
};

export const updateWorld = (world, dt) => {
    const ticked = world.entities.map((e) => tickEntityTimers(e, dt));

    let newWorld = { ...world, entities: ticked };
    for (const entity of ticked) {
        const update = UPDATERS[entity.kind];
        if (!update) continue;
        const { entity: nextEntity, world: nextWorld } = update(
            entity,
            dt,
            newWorld,
        );
        newWorld = {
            ...nextWorld,
            entities: replaceById(nextWorld.entities, nextEntity),
        };
    }

    const alive = newWorld.entities.filter((e) => !isDead(e));
    return { ...newWorld, entities: alive, index: buildIndex(alive) };
};

const tickEntityTimers = (entity, dt) => {
    let next = entity.skills
        ? { ...entity, skills: entity.skills.map((s) => updateSkill(s, dt)) }
        : entity;
    next = updateTint(next, dt);
    return next;
};

const replaceById = (entities, entity) =>
    entities.map((e) => (e.id === entity.id ? entity : e));
