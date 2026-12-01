import { makeStats } from "../systems/stats.js";
import { makePool } from "../systems/pool.js";
import { nextEntityId } from "../util/id.js";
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
});

export const updateEnemy = (entity, dt, world) => ({ entity, world });
