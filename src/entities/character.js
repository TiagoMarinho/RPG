import { makeStats } from "../systems/stats.js";
import { makeSkill } from "../systems/skills.js";
import { makeInventory } from "../systems/inventory.js";
import { makeLeveling } from "../systems/leveling.js";
import { makePool, add, clampToMax } from "../systems/pool.js";
import { resolveStat } from "../systems/stats.js";
import { nextEntityId } from "../util/id.js";

export const makeCharacter = ({ x = 0, y = 0, baseStats = {} } = {}) => {
    const stats = makeStats(baseStats);
    return {
        id: nextEntityId(),
        kind: "character",
        position: { x, y },
        stats,
        health: makePool(stats.base.maxHealth || 100),
        mana: makePool(stats.base.maxMana || 50),
        skills: [
            makeSkill({ name: "attack", manaCost: 5, cooldown: 0.5, range: 1 }),
        ],
        inventory: makeInventory(),
        leveling: makeLeveling(),
        gold: 0,
    };
};

// Regens health and mana toward their stat-derived maxima.
export const updateCharacter = (entity, dt, world) => ({
    entity: {
        ...entity,
        health: clampToMax(
            add(entity.health, resolveStat(entity.stats, "healthRegen") * dt),
            resolveStat(entity.stats, "maxHealth"),
        ),
        mana: clampToMax(
            add(entity.mana, resolveStat(entity.stats, "manaRegen") * dt),
            resolveStat(entity.stats, "maxMana"),
        ),
    },
    world,
});
