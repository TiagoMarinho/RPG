import { setCell } from "./grid.js";
import { colors } from "../config.js";

const BAR_WIDTH = 10;
const PANEL_X = 1;
const PANEL_Y = 1;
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
    for (let dy = 0; dy < h; dy++) {
        g = setCell(g, x, y + dy, { text: "[", fg });
        g = setCell(g, x + w - 1, y + dy, { text: "]", fg });
    }
    return g;
};

const drawText = (grid, x, y, text, fg) => {
    let g = grid;
    for (let i = 0; i < text.length; i++)
        g = setCell(g, x + i, y, { text: text[i], fg });
    return g;
};

const barString = (current, max) => {
    const ratio = max > 0 ? current / max : 0;
    const filled = Math.round(ratio * BAR_WIDTH);
    return "#".repeat(filled) + ".".repeat(BAR_WIDTH - filled);
};

const drawSkillBar = (grid, skills) => {
    if (!skills || skills.length === 0) return grid;

    const slots = skills.map((skill) => {
        const label = skill.name.slice(0, 6);
        if (skill.cooldownRemaining > 0)
            return {
                text: `[${label} ${skill.cooldownRemaining.toFixed(1)}]`,
                fg: "#666",
            };
        return { text: `[${label}]`, fg: colors.player };
    });

    const barText = slots.map((s) => s.text).join(" ");
    const x = Math.floor((grid.width - barText.length) / 2);
    const y = grid.height - 2;

    let g = fillRect(grid, x - 1, y, barText.length + 2, 1, BG);
    g = setCell(g, x - 1, y, { text: "[", fg: BORDER });
    g = setCell(g, x + barText.length, y, { text: "]", fg: BORDER });

    let cx = x;
    for (const slot of slots) {
        g = drawText(g, cx, y, slot.text, slot.fg);
        cx += slot.text.length + 1;
    }

    return g;
};

export const drawUi = (grid, character) => {
    if (!character) return grid;

    const hpMax = character.stats.base.maxHealth || 100;
    const mpMax = character.stats.base.maxMana || 50;
    const level = character.leveling?.level ?? 1;
    const gold = character.gold ?? 0;

    const lines = [
        {
            text: `HP [${barString(character.health.amount, hpMax)}] ${Math.ceil(character.health.amount)}/${hpMax}`,
            fg: colors.player,
        },
        {
            text: `MP [${barString(character.mana.amount, mpMax)}] ${Math.ceil(character.mana.amount)}/${mpMax}`,
            fg: "#4af",
        },
        { text: `Lv ${level}  Gold ${gold}`, fg: "#aa8844" },
    ];

    const contentW = Math.max(...lines.map((l) => l.text.length));
    const panelW = contentW + 2;
    const panelH = lines.length;

    let g = fillRect(grid, PANEL_X, PANEL_Y, panelW, panelH, BG);
    g = drawBorder(g, PANEL_X, PANEL_Y, panelW, panelH, BORDER);

    for (let i = 0; i < lines.length; i++) {
        g = drawText(g, PANEL_X + 1, PANEL_Y + i, lines[i].text, lines[i].fg);
    }

    g = drawSkillBar(g, character.skills);

    return g;
};
