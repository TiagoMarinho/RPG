import { updateSkill } from "./systems/skills.js";
import { isDead } from "./systems/damage.js";
import { updateCharacter } from "./entities/character.js";
import { updateEnemy } from "./entities/enemy.js";

const UPDATERS = {
    character: updateCharacter,
    enemy: updateEnemy,
};

export const makeWorld = (entities = []) => ({ entities });

export const addEntity = (world, entity) => ({
    ...world,
    entities: [...world.entities, entity],
});

// Pure: advances every entity by dt and removes the dead.
export const updateWorld = (world, dt) => {
    const ticked = world.entities.map((e) => tickSkills(e, dt));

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

    return {
        ...newWorld,
        entities: newWorld.entities.filter((e) => !isDead(e)),
    };
};

const tickSkills = (entity, dt) =>
    entity.skills
        ? { ...entity, skills: entity.skills.map((s) => updateSkill(s, dt)) }
        : entity;

const replaceById = (entities, entity) =>
    entities.map((e) => (e.id === entity.id ? entity : e));
