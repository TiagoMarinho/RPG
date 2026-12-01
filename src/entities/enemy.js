import { makeStats } from "../systems/stats.js";
import { cast } from "../systems/skills.js";
import { makePool } from "../systems/pool.js";
import { nextEntityId } from "../util/id.js";
import { makeAttackSkill } from "./character.js";
import { enemy as enemyConfig } from "../config.js";

export const makeEnemy = ({
    x = 0,
    y = 0,
    baseStats = {},
    health = enemyConfig.health,
} = {}) => ({
    id: nextEntityId(),
    kind: "enemy",
    position: { x, y },
    stats: makeStats({ damage: enemyConfig.damage, ...baseStats }),
    health: makePool(health),
    skills: [makeAttackSkill()],
});

// Attacks the nearest target in range using its first skill.
export const updateEnemy = (entity, dt, world) => {
    const result = entity.skills[0]
        ? cast(world, entity.id, entity.skills[0])
        : null;
    return { entity, world: result ? result.world : world };
};
