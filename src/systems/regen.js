import { add, clampToMax } from "./pool.js";
import { resolveStat } from "./stats.js";

export const regenPools = (entity, dt) => {
    const healthRegen = resolveStat(entity.stats, "healthRegen") * dt;
    const manaRegen = resolveStat(entity.stats, "manaRegen") * dt;
    return {
        ...entity,
        health: clampToMax(
            add(entity.health, healthRegen),
            resolveStat(entity.stats, "maxHealth"),
        ),
        mana: clampToMax(
            add(entity.mana, manaRegen),
            resolveStat(entity.stats, "maxMana"),
        ),
    };
};
