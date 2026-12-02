import { updateSkill } from "./systems/skills.js";
import { resolveStat } from "./systems/stats.js";
import { isDead } from "./systems/damage.js";
import { updateTint } from "./systems/tint.js";
import { buildIndex, withEntities } from "./systems/spatial.js";
import { updateCharacter } from "./entities/character.js";
import { updateEnemy } from "./entities/enemy.js";

const UPDATERS = {
    character: updateCharacter,
    enemy: updateEnemy,
};

export const makeWorld = (entities = []) => withEntities({}, entities);

export const addEntity = (world, entity) =>
    withEntities(world, [...world.entities, entity]);

export const updateWorld = (world, dt) => {
    const ticked = world.entities.map((e) => tickEntityTimers(e, dt));

    let newWorld = { ...world, entities: ticked };
    for (const entity of ticked) {
        if (isDead(entity)) continue;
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
    return withEntities(newWorld, alive);
};

const tickEntityTimers = (entity, dt) => {
    const speed = resolveStat(entity.stats, "attackSpeed");
    let next = entity.skills
        ? {
              ...entity,
              skills: entity.skills.map((s) => updateSkill(s, dt, speed)),
          }
        : entity;
    next = updateTint(next, dt);
    return next;
};

const replaceById = (entities, entity) =>
    entities.map((e) => (e.id === entity.id ? entity : e));
