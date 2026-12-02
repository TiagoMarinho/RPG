import { updateSkill } from "./systems/skills.js";
import { resolveStat } from "./systems/stats.js";
import { isDead } from "./systems/damage.js";
import { updateTint } from "./systems/tint.js";
import { tickIndicators } from "./systems/indicator.js";
import { entityById, moveInIndex, withEntities } from "./systems/spatial.js";
import { updateCharacter } from "./entities/character.js";
import { updateEnemy } from "./entities/enemy.js";
import { KINDS } from "./config.js";

const UPDATERS = {
    [KINDS.character]: updateCharacter,
    [KINDS.enemy]: updateEnemy,
};

export const makeWorld = (entities = []) => withEntities({}, entities);

export const addEntity = (world, entity) =>
    withEntities(world, [...world.entities, entity]);

export const updateWorld = (world, dt) => {
    const ticked = world.entities.map((e) => tickEntityTimers(e, dt));
    let newWorld = { ...world, entities: ticked };

    for (const id of ticked.map((e) => e.id)) {
        const entity = entityById(newWorld.entities, id);
        if (!entity || isDead(entity)) continue;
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
            index: patchIndex(nextWorld.index, entity, nextEntity),
        };
    }

    const alive = newWorld.entities.filter((e) => !isDead(e));
    return withEntities(newWorld, alive);
};

const patchIndex = (index, fromEntity, toEntity) => {
    if (
        fromEntity.position.x === toEntity.position.x &&
        fromEntity.position.y === toEntity.position.y
    )
        return index;
    const next = new Map(index);
    moveInIndex(next, toEntity, fromEntity.position);
    return next;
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
    next = tickIndicators(next, dt);
    return next;
};

const replaceById = (entities, entity) =>
    entities.map((e) => (e.id === entity.id ? entity : e));
