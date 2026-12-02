import { colors, KINDS } from "../config.js";
import { blendColor } from "../util/color.js";

export const renderEntity = (entity) => {
    if (entity.kind === KINDS.character)
        return { text: "@", fg: colors.player };
    if (entity.kind === KINDS.enemy)
        return entity.health.amount <= 0
            ? { text: "X", fg: colors.dead }
            : { text: "E", fg: colors.enemy };
    return { text: "?", fg: colors.unknown };
};

export const resolveCell = (entity) => {
    const base = renderEntity(entity);
    if (!entity.tint) return base;
    const { remaining, total } = entity.tint;
    const alpha = Math.max(0, Math.min(1, remaining / total));
    return {
        text: base.text,
        fg: blendColor(base.fg, entity.tint.color, alpha),
    };
};
