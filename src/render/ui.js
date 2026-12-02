import { setCell } from "./grid.js";
import { colors } from "../config.js";

const BAR_WIDTH = 10;
const PANEL_X = 1;
const PANEL_Y = 1;
const PANEL_W = 26;
const PANEL_H = 3;
const BG = colors.empty;
const BORDER = "#555";

const fillRect = (grid, x, y, w, h, fg) => {
    let g = grid;
    for (let dy = 0; dy < h; dy++)
        for (let dx = 0; dx < w; dx++)
            g = setCell(g, x + dx, y + dy, { text: " ", fg });
    return g;
};

const drawBorder = (grid, x, y, w, h, fg) => {
    let g = grid;
    g = setCell(g, x, y, { text: "[", fg });
    g = setCell(g, x + w - 1, y, { text: "]", fg });
    g = setCell(g, x, y + h - 1, { text: "[", fg });
    g = setCell(g, x + w - 1, y + h - 1, { text: "]", fg });
    return g;
};

const drawText = (grid, x, y, text, fg) => {
    let g = grid;
    for (let i = 0; i < text.length; i++)
        g = setCell(g, x + i, y, { text: text[i], fg });
    return g;
};

const drawBar = (grid, x, y, current, max, fg) => {
    const ratio = max > 0 ? current / max : 0;
    const filled = Math.round(ratio * BAR_WIDTH);
    let g = grid;
    for (let i = 0; i < BAR_WIDTH; i++)
        g = setCell(g, x + i, y, { text: i < filled ? "#" : ".", fg });
    return g;
};

export const drawUi = (grid, character) => {
    if (!character) return grid;

    let g = fillRect(grid, PANEL_X, PANEL_Y, PANEL_W, PANEL_H, BG);
    g = drawBorder(g, PANEL_X, PANEL_Y, PANEL_W, PANEL_H, BORDER);

    const hpMax = character.stats.base.maxHealth || 100;
    const mpMax = character.stats.base.maxMana || 50;
    const level = character.leveling?.level ?? 1;
    const gold = character.gold ?? 0;

    g = drawText(g, PANEL_X + 1, PANEL_Y, "HP", colors.player);
    g = drawBar(
        g,
        PANEL_X + 4,
        PANEL_Y,
        character.health.amount,
        hpMax,
        colors.player,
    );
    g = drawText(
        g,
        PANEL_X + 5 + BAR_WIDTH,
        PANEL_Y,
        `${Math.ceil(character.health.amount)}/${hpMax}`,
        colors.player,
    );

    g = drawText(g, PANEL_X + 1, PANEL_Y + 1, "MP", "#4af");
    g = drawBar(
        g,
        PANEL_X + 4,
        PANEL_Y + 1,
        character.mana.amount,
        mpMax,
        "#4af",
    );
    g = drawText(
        g,
        PANEL_X + 5 + BAR_WIDTH,
        PANEL_Y + 1,
        `${Math.ceil(character.mana.amount)}/${mpMax}`,
        "#4af",
    );

    g = drawText(
        g,
        PANEL_X + 1,
        PANEL_Y + 2,
        `Lv ${level}  Gold ${gold}`,
        "#aa8844",
    );

    return g;
};
