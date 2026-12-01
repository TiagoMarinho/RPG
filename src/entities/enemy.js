import { makeStats } from "../systems/stats.js";
import { makeSkill, cast } from "../systems/skills.js";
import { makePool } from "../systems/pool.js";
import { nextEntityId } from "../util/id.js";

export const makeEnemy = ({
    x = 0,
    y = 0,
    baseStats = {},
    health = 30,
} = {}) => ({
    id: nextEntityId(),
    kind: "enemy",
    position: { x, y },
    stats: makeStats({ damage: 5, ...baseStats }),
    health: makePool(health),
    skills: [makeSkill({ name: "attack", manaCost: 0, cooldown: 1, range: 1 })],
});

// Attacks the nearest target in range using its first skill.
export const updateEnemy = (entity, dt, world) => {
    const result = entity.skills[0]
        ? cast(world, entity.id, entity.skills[0])
        : null;
    return { entity, world: result ? result.world : world };
};
