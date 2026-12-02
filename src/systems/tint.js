import { tints } from "../config.js";
import { mustGet } from "../util/lookup.js";

export const applyTint = (entity, name) => {
    const { color, duration } = mustGet(tints, name, "tint");
    return {
        ...entity,
        tint: { name, color, remaining: duration, total: duration },
    };
};

export const updateTint = (entity, dt) => {
    if (!entity.tint) return entity;
    const remaining = entity.tint.remaining - dt;
    if (remaining <= 0) {
        const { tint, ...rest } = entity;
        return rest;
    }
    return { ...entity, tint: { ...entity.tint, remaining } };
};
