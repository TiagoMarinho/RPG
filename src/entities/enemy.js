import { makeStats } from "../systems/stats.js";
import { makePool, add, clampToMax } from "../systems/pool.js";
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
} from "../config.js";
import { resolveStat } from "../systems/stats.js";
import {
    perceive,
    stepToward,
    randomNeighbor,
    canAttack,
} from "../systems/enemyAI.js";
import { isWalkable, isOccupied } from "../systems/map.js";
import { entityById, moveInIndex } from "../systems/spatial.js";
import { withIndicator } from "../systems/indicator.js";
import { cast } from "../systems/skills.js";

const SIGHT_RANGE = 8;
const WANDER_INTERVAL = 1.0;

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
        damage: enemyConfig.damage,
        moveSpeed: enemyConfig.moveSpeed,
        maxHealth: health,
        maxMana: 20,
        manaRegen: 5,
        healthRegen: 1,
        attackSpeed: enemyConfig.attackSpeed,
        ...baseStats,
    }),
    health: makePool(health),
    mana: makePool(20),
    skills: [makeSkill({ name: "attack", ...attackSkill })],
    ai: { state: AI_STATES.wander, moveAccumulator: 0, wanderTimer: 0 },
});

const HUNTING_STATES = [AI_STATES.chase, AI_STATES.attack];

export const updateEnemy = (entity, dt, world) => {
    const regened = regenPools(entity, dt);
    const target = perceive(regened, world, SIGHT_RANGE);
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

const regenPools = (entity, dt) => {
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

const chase = (entity, dt, world, target) => {
    const interval = 1 / resolveStat(entity.stats, "moveSpeed");
    let acc = entity.ai.moveAccumulator + dt;
    let pos = { ...entity.position };

    while (acc >= interval) {
        acc -= interval;
        const next = stepToward(pos, target.position);
        if (!isWalkable(world.map, next.x, next.y)) break;
        if (isOccupied(world, next.x, next.y, entity.id)) break;
        pos = next;
    }

    const updated = {
        ...entity,
        position: pos,
        ai: { ...entity.ai, state: AI_STATES.chase, moveAccumulator: acc },
    };
    return { entity: updated, world: moveEntity(world, entity, updated) };
};

const attack = (entity, world) => {
    const skill = entity.skills[0];
    if (!skill) return { entity, world };

    const result = cast(world, entity.id, skill);
    if (!result) return { entity, world };

    const caster = entityById(result.world.entities, entity.id);
    return {
        entity: {
            ...caster,
            indicators: entity.indicators ?? caster.indicators,
            ai: { ...caster.ai, state: AI_STATES.attack },
        },
        world: result.world,
    };
};

const wander = (entity, dt, world, state = AI_STATES.wander) => {
    let timer = entity.ai.wanderTimer + dt;
    let pos = entity.position;

    if (timer >= WANDER_INTERVAL) {
        timer = 0;
        const next = randomNeighbor(entity, world);
        if (next) pos = next;
    }

    const updated = {
        ...entity,
        position: pos,
        ai: { ...entity.ai, state, wanderTimer: timer },
    };
    return { entity: updated, world: moveEntity(world, entity, updated) };
};

const moveEntity = (world, fromEntity, toEntity) => {
    if (
        fromEntity.position.x === toEntity.position.x &&
        fromEntity.position.y === toEntity.position.y
    )
        return world;
    const entities = world.entities.map((e) =>
        e.id === toEntity.id ? toEntity : e,
    );
    const index = new Map(world.index);
    moveInIndex(index, toEntity, fromEntity.position);
    return { ...world, entities, index };
};
