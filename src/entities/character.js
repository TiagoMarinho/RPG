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
    KINDS,
    FACTIONS,
} from "../config.js";

export const makeCharacter = ({
    x = 0,
    y = 0,
    faction = FACTIONS.player,
    baseStats = {},
} = {}) => {
    const stats = makeStats({ ...characterConfig.stats, ...baseStats });
    return {
        id: nextEntityId(),
        kind: KINDS.character,
        faction,
        position: { x, y },
        stats,
        health: makePool(stats.base.maxHealth),
        mana: makePool(stats.base.maxMana),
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

    const next = { ...entity, health: nextHealth, mana: nextMana };
    const healed = regen > 0 && nextHealth.amount > entity.health.amount;
    const alreadyHealing = entity.tint?.name === "heal";
    if (healed && !alreadyHealing)
        return { entity: applyTint(next, "heal"), world };

    return { entity: next, world };
};

export const makeAttackSkill = () =>
    makeSkill({ name: "attack", ...attackSkill });
