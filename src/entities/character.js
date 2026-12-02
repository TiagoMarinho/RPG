import { makeStats, resolveStat } from "../systems/stats.js";
import { makeSkill } from "../systems/skills.js";
import { makeInventory } from "../systems/inventory.js";
import { makeLeveling } from "../systems/leveling.js";
import { makePool, add, clampToMax } from "../systems/pool.js";
import { applyTint } from "../systems/tint.js";
import { nextEntityId } from "../util/id.js";
import {
    character as characterConfig,
    attackSkill,
    inventory,
    leveling,
} from "../config.js";

export const makeCharacter = ({ x = 0, y = 0, baseStats = {} } = {}) => {
    const stats = makeStats(baseStats);
    return {
        id: nextEntityId(),
        kind: "character",
        position: { x, y },
        stats,
        health: makePool(
            stats.base.maxHealth || characterConfig.stats.maxHealth,
        ),
        mana: makePool(stats.base.maxMana || characterConfig.stats.maxMana),
        skills: [makeAttackSkill()],
        inventory: makeInventory(inventory.maxSlots, inventory.maxStack),
        leveling: makeLeveling({
            experience: 0,
            ...leveling,
        }),
        gold: 0,
    };
};

export const updateCharacter = (entity, dt, world) => {
    const regen = resolveStat(entity.stats, "healthRegen") * dt;
    const nextHealth = clampToMax(
        add(entity.health, regen),
        resolveStat(entity.stats, "maxHealth"),
    );
    const nextMana = clampToMax(
        add(entity.mana, resolveStat(entity.stats, "manaRegen") * dt),
        resolveStat(entity.stats, "maxMana"),
    );

    let next = { ...entity, health: nextHealth, mana: nextMana };
    if (regen > 0 && nextHealth.amount > entity.health.amount)
        next = applyTint(next, "heal");

    return { entity: next, world };
};

export const makeAttackSkill = () =>
    makeSkill({ name: "attack", ...attackSkill });
