import { makeStats } from "../systems/stats.js";
import { cast } from "../systems/skills.js";
import { makePool } from "../systems/pool.js";
import { nextEntityId } from "../util/id.js";
import { makeAttackSkill } from "./character.js";

const DEFAULT_HEALTH = 30;
const DEFAULT_DAMAGE = 5;

export const makeEnemy = ({
    x = 0,
    y = 0,
    baseStats = {},
    health = DEFAULT_HEALTH,
} = {}) => ({
    id: nextEntityId(),
    kind: "enemy",
    position: { x, y },
    stats: makeStats({ damage: DEFAULT_DAMAGE, ...baseStats }),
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
