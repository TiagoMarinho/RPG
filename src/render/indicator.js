import { blendColor } from "../util/color.js";
import { colors, INDICATOR_TYPES } from "../config.js";

const PRIORITY = [
    INDICATOR_TYPES.damage,
    INDICATOR_TYPES.alert,
    INDICATOR_TYPES.lost,
];

const VISUALS = {
    [INDICATOR_TYPES.alert]: { text: "!", fg: "#fc0" },
    [INDICATOR_TYPES.lost]: { text: "?", fg: "#888" },
};

const pickIndicator = (indicators) => {
    for (const type of PRIORITY) {
        const found = indicators.find((i) => i.type === type);
        if (found) return found;
    }
    return null;
};

export const resolveIndicatorCell = (entity, background = colors.empty) => {
    if (!entity.indicators || entity.indicators.length === 0) return null;
    const indicator = pickIndicator(entity.indicators);
    if (!indicator) return null;

    const alpha = Math.max(0, Math.min(1, indicator.ttl / indicator.maxTtl));
    const base =
        indicator.type === INDICATOR_TYPES.damage
            ? { text: String(indicator.amount), fg: "#f66" }
            : VISUALS[indicator.type];

    return { text: base.text, fg: blendColor(background, base.fg, alpha) };
};
