import { updateSkill, cast } from "./systems/skills.js";
import { resolveStat } from "./systems/stats.js";
import { addAmount, clampToMax, isDead } from "./systems/health.js";

export const makeWorld = (entities = []) => ({ entities });

export const addEntity = (world, entity) => ({
    ...world,
    entities: [...world.entities, entity],
});

// Pure: returns a new world after advancing all entities by dt.
export const updateWorld = (world, dt) => {
    let newWorld = {
        ...world,
        entities: world.entities.map((e) => tickSkills(e, dt)),
    };

    // Combatants act: enemies attack nearby characters.
    for (const entity of newWorld.entities) {
        if (entity.kind !== "enemy") continue;
        const result = cast(newWorld, entity.id, 0);
        if (result) newWorld = result.world;
    }

    // Regen for characters.
    newWorld = {
        ...newWorld,
        entities: newWorld.entities.map((e) =>
            e.kind === "character" ? regen(e, dt) : e,
        ),
    };

    // Remove the dead.
    newWorld = {
        ...newWorld,
        entities: newWorld.entities.filter((e) => !isDead(e.health)),
    };

    return newWorld;
};

const tickSkills = (entity, dt) =>
    entity.skills
        ? { ...entity, skills: entity.skills.map((s) => updateSkill(s, dt)) }
        : entity;

const regen = (character, dt) => ({
    ...character,
    health: clampToMax(
        addAmount(
            character.health,
            resolveStat(character.stats, "healthRegen") * dt,
        ),
        resolveStat(character.stats, "maxHealth"),
    ),
    mana: clampToMax(
        addAmount(
            character.mana,
            resolveStat(character.stats, "manaRegen") * dt,
        ),
        resolveStat(character.stats, "maxMana"),
    ),
});
