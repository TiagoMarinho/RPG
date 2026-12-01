import { makeStats, resolveStat } from "../systems/stats.js";
import { makeSkill } from "../systems/skills.js";
import { makeInventory } from "../systems/inventory.js";
import { makeLeveling } from "../systems/leveling.js";
import { makePool, add, clampToMax } from "../systems/pool.js";
import { nextEntityId } from "../util/id.js";

const DEFAULT_MAX_HEALTH = 100;
const DEFAULT_MAX_MANA = 50;

const ATTACK_MANA_COST = 5;
const ATTACK_COOLDOWN = 0.5;
const ATTACK_RANGE = 1;

export const makeCharacter = ({ x = 0, y = 0, baseStats = {} } = {}) => {
    const stats = makeStats(baseStats);
    return {
        id: nextEntityId(),
        kind: "character",
        position: { x, y },
        stats,
        health: makePool(stats.base.maxHealth || DEFAULT_MAX_HEALTH),
        mana: makePool(stats.base.maxMana || DEFAULT_MAX_MANA),
        skills: [makeAttackSkill()],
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

export const makeAttackSkill = () =>
    makeSkill({
        name: "attack",
        manaCost: ATTACK_MANA_COST,
        cooldown: ATTACK_COOLDOWN,
        range: ATTACK_RANGE,
    });
