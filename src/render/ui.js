import { setCell } from "./grid.js";
import { colors } from "../config.js";

const BAR_WIDTH = 10;

const drawBar = (grid, x, y, current, max, filledChar, emptyChar, fg) => {
    const ratio = max > 0 ? current / max : 0;
    const filled = Math.round(ratio * BAR_WIDTH);
    let g = grid;
    g = setCell(g, x, y, { text: "[", fg });
    for (let i = 0; i < BAR_WIDTH; i++) {
        const ch = i < filled ? filledChar : emptyChar;
        g = setCell(g, x + 1 + i, y, { text: ch, fg });
    }
    g = setCell(g, x + 1 + BAR_WIDTH, y, { text: "]", fg });
    return g;
};

const drawText = (grid, x, y, text, fg) => {
    let g = grid;
    for (let i = 0; i < text.length; i++) {
        g = setCell(g, x + i, y, { text: text[i], fg });
    }
    return g;
};

export const drawUi = (grid, character) => {
    if (!character) return grid;

    let g = grid;
    const hpMax = character.stats.base.maxHealth || 100;
    const mpMax = character.stats.base.maxMana || 50;

    g = drawText(g, 1, 1, "HP", colors.player);
    g = drawBar(
        g,
        4,
        1,
        character.health.amount,
        hpMax,
        "#",
        ".",
        colors.player,
    );
    g = drawText(
        g,
        16,
        1,
        `${Math.ceil(character.health.amount)}/${hpMax}`,
        colors.player,
    );

    g = drawText(g, 1, 2, "MP", "#4af");
    g = drawBar(g, 4, 2, character.mana.amount, mpMax, "#", ".", "#4af");
    g = drawText(
        g,
        16,
        2,
        `${Math.ceil(character.mana.amount)}/${mpMax}`,
        "#4af",
    );

    const level = character.leveling?.level ?? 1;
    const gold = character.gold ?? 0;
    g = drawText(g, 1, 3, `Lv ${level}  Gold ${gold}`, "#aa8844");

    return g;
};
