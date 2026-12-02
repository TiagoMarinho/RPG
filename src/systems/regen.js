import { add, clampToMax } from "./pool.js";
import { resolveStat } from "./stats.js";
import { STATS } from "../config.js";

export const regenPools = (entity, dt) => {
    const healthRegen = resolveStat(entity.stats, STATS.healthRegen) * dt;
    const manaRegen = resolveStat(entity.stats, STATS.manaRegen) * dt;
    return {
        ...entity,
        health: clampToMax(
            add(entity.health, healthRegen),
            resolveStat(entity.stats, STATS.maxHealth),
        ),
        mana: clampToMax(
            add(entity.mana, manaRegen),
            resolveStat(entity.stats, STATS.maxMana),
        ),
    };
};
