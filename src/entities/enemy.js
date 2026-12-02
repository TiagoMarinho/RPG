import { makeStats, resolveStat } from "../systems/stats.js";
import { makePool } from "../systems/pool.js";
import { regenPools } from "../systems/regen.js";
import { makeSkill } from "../systems/skills.js";
import { nextEntityId } from "../util/id.js";
import {
    enemy as enemyConfig,
    attackSkill,
    indicators as indicatorConfig,
    KINDS,
    FACTIONS,
    AI_STATES,
    INDICATOR_TYPES,
    STATS,
} from "../config.js";
import {
    perceive,
    stepToward,
    randomNeighbor,
    canAttack,
} from "../systems/enemyAI.js";
import { isWalkable, isOccupied } from "../systems/map.js";
import { entityById, replaceEntityInWorld } from "../systems/spatial.js";
import { withIndicator } from "../systems/indicator.js";
import { cast } from "../systems/skills.js";

export const makeEnemy = ({
    x = 0,
    y = 0,
    faction = FACTIONS.enemy,
    baseStats = {},
    health = enemyConfig.health,
} = {}) => ({
    id: nextEntityId(),
    kind: KINDS.enemy,
    faction,
    position: { x, y },
    stats: makeStats({
        [STATS.damage]: enemyConfig.damage,
        [STATS.moveSpeed]: enemyConfig.moveSpeed,
        [STATS.maxHealth]: health,
        [STATS.maxMana]: enemyConfig.maxMana,
        [STATS.manaRegen]: enemyConfig.manaRegen,
        [STATS.healthRegen]: enemyConfig.healthRegen,
        [STATS.attackSpeed]: enemyConfig.attackSpeed,
        ...baseStats,
    }),
    health: makePool(health),
    mana: makePool(enemyConfig.maxMana),
    skills: [makeSkill({ name: "attack", ...attackSkill })],
    ai: { state: AI_STATES.wander, moveAccumulator: 0, wanderTimer: 0 },
});

const HUNTING_STATES = [AI_STATES.chase, AI_STATES.attack];

export const updateEnemy = (entity, dt, world) => {
    const regened = regenPools(entity, dt);
    const target = perceive(regened, world, enemyConfig.sightRange);
    const prevState = entity.ai.state;
    const wasHunting = HUNTING_STATES.includes(prevState);

    if (!target) {
        if (wasHunting)
            return wander(
                withIndicator(regened, makeLost()),
                dt,
                world,
                AI_STATES.lost,
            );
        const recovered =
            prevState === AI_STATES.lost ? AI_STATES.wander : prevState;
        return wander(regened, dt, world, recovered);
    }

    const justNoticed =
        prevState === AI_STATES.wander
            ? withIndicator(regened, makeAlert())
            : regened;

    if (canAttack(justNoticed, target, justNoticed.skills[0]?.range ?? 1))
        return attack(justNoticed, world);

    return chase(justNoticed, dt, world, target);
};

const makeAlert = () => ({
    type: INDICATOR_TYPES.alert,
    ttl: indicatorConfig.alert,
    maxTtl: indicatorConfig.alert,
});

const makeLost = () => ({
    type: INDICATOR_TYPES.lost,
    ttl: indicatorConfig.lost,
    maxTtl: indicatorConfig.lost,
});

const chase = (entity, dt, world, target) => {
    const interval = 1 / resolveStat(entity.stats, STATS.moveSpeed);
    let accumulator = entity.ai.moveAccumulator + dt;
    let position = { ...entity.position };

    while (accumulator >= interval) {
        accumulator -= interval;
        const next = stepToward(position, target.position);
        if (!isWalkable(world.map, next.x, next.y)) break;
        if (isOccupied(world, next.x, next.y, entity.id)) break;
        position = next;
    }

    const updated = {
        ...entity,
        position,
        ai: {
            ...entity.ai,
            state: AI_STATES.chase,
            moveAccumulator: accumulator,
        },
    };
    return { entity: updated, world };
};

const attack = (entity, world) => {
    const skill = entity.skills[0];
    if (!skill) return { entity, world };

    const freshWorld = replaceEntityInWorld(world, entity);
    const result = cast(freshWorld, entity.id, skill);
    if (!result) return { entity, world };

    const caster = entityById(result.world.entities, entity.id);
    return {
        entity: { ...caster, ai: { ...caster.ai, state: AI_STATES.attack } },
        world: result.world,
    };
};

const wander = (entity, dt, world, state = AI_STATES.wander) => {
    let timer = entity.ai.wanderTimer + dt;
    let position = entity.position;

    if (timer >= enemyConfig.wanderInterval) {
        timer = 0;
        const next = randomNeighbor(entity, world);
        if (next) position = next;
    }

    const updated = {
        ...entity,
        position,
        ai: { ...entity.ai, state, wanderTimer: timer },
    };
    return { entity: updated, world };
};
