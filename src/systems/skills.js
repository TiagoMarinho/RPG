import { resolveStat } from "./stats.js";
import { remove } from "./pool.js";
import { applyMitigation } from "./damage.js";
import { applyTint } from "./tint.js";
import { entityById, entitiesInRadius } from "./spatial.js";
import { chebyshev } from "./distance.js";
import { isHostile } from "./faction.js";
import { withIndicator } from "./indicator.js";
import {
    relations,
    indicators as indicatorConfig,
    INDICATOR_TYPES,
    STATS,
    TINTS,
} from "../config.js";

export const READY_FLASH = 0.3;

export const makeSkill = ({
    name,
    manaCost = 0,
    cooldown = 0,
    range = 1,
    cooldownRemaining = 0,
} = {}) => ({
    name,
    manaCost,
    cooldown,
    range,
    cooldownRemaining,
    readyFlash: 0,
});

export const canUse = (skill, caster) => {
    if (skill.cooldownRemaining > 0) return false;
    if (!caster.mana) return true; // no mana pool: mana cost is irrelevant
    return caster.mana.amount >= skill.manaCost;
};

export const updateSkill = (skill, dt, speed = 1) => {
    const nextCooldown = Math.max(0, skill.cooldownRemaining - dt * speed);
    const justBecameReady = skill.cooldownRemaining > 0 && nextCooldown === 0;
    return {
        ...skill,
        cooldownRemaining: nextCooldown,
        readyFlash: justBecameReady
            ? READY_FLASH
            : Math.max(0, (skill.readyFlash ?? 0) - dt),
    };
};

export const cast = (world, casterId, skill, target = undefined) => {
    const caster = entityById(world.entities, casterId);
    if (!caster || !canUse(skill, caster)) return null;

    const resolvedTarget =
        target === undefined
            ? findNearestInRange(caster, world, skill.range)
            : target;
    const mitigated = resolvedTarget
        ? applyMitigation(
              resolveStat(caster.stats, STATS.damage),
              resolveStat(resolvedTarget.stats, STATS.defense),
          )
        : 0;

    const entities = world.entities.map((e) => {
        if (e.id === casterId)
            return {
                ...e,
                mana: e.mana
                    ? { ...e.mana, amount: e.mana.amount - skill.manaCost }
                    : e.mana,
                skills: e.skills.map((s) =>
                    s.name === skill.name
                        ? { ...s, cooldownRemaining: s.cooldown }
                        : s,
                ),
            };
        if (resolvedTarget && e.id === resolvedTarget.id) {
            const damaged = {
                ...e,
                health: remove(e.health, mitigated),
            };
            const withNumber = withIndicator(damaged, {
                type: INDICATOR_TYPES.damage,
                amount: Math.round(mitigated),
                ttl: indicatorConfig.damage,
                maxTtl: indicatorConfig.damage,
            });
            return applyTint(withNumber, TINTS.damage);
        }
        return e;
    });
    const newWorld = { ...world, entities };

    const effects = resolvedTarget
        ? [{ type: "damaged", targetId: resolvedTarget.id, damage: mitigated }]
        : [];

    return { world: newWorld, effects };
};

export const findNearestInRange = (caster, world, range) => {
    const candidates = entitiesInRadius(
        world.index,
        caster.position.x,
        caster.position.y,
        range,
    );
    let nearest = null;
    let nearestDist = range;
    for (const entity of candidates) {
        if (entity.id === caster.id) continue;
        if (!entity.health) continue;
        if (!isHostile(relations, caster.faction, entity.faction)) continue;
        const dist = chebyshev(caster.position, entity.position);
        if (dist <= nearestDist) {
            nearest = entity;
            nearestDist = dist;
        }
    }
    return nearest;
};
