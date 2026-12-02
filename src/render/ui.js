import { setCell } from "./grid.js";
import { colors } from "../config.js";
import { blendColor } from "../util/color.js";
import { READY_FLASH } from "../systems/skills.js";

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

const SLOT_PAD = 1;

const drawSkillBar = (grid, skills, mana) => {
    if (!skills || skills.length === 0) return grid;

    const slots = skills.map((skill) => {
        const name = skill.name.slice(0, 8);
        const onCooldown = skill.cooldownRemaining > 0;
        const noMana = mana < skill.manaCost;
        const status = onCooldown
            ? `${skill.cooldownRemaining.toFixed(1)}s`
            : noMana
              ? "no mana"
              : "ready";
        return {
            name,
            status,
            onCooldown: onCooldown || noMana,
            readyFlash: skill.readyFlash ?? 0,
        };
    });

    const slotW =
        Math.max(
            ...slots.map((s) => Math.max(s.name.length, s.status.length)),
        ) +
        SLOT_PAD * 2;
    const barW = slots.length * slotW + (slots.length - 1);
    const barH = 2;
    const x = Math.floor((grid.width - barW) / 2);
    const y = grid.height - barH - 1;

    let g = fillRect(grid, x - 1, y - 1, barW + 2, barH + 2, BG);

    for (let dy = 0; dy < barH + 2; dy++) {
        g = setCell(g, x - 1, y - 1 + dy, { text: "[", fg: BORDER });
        g = setCell(g, x + barW, y - 1 + dy, { text: "]", fg: BORDER });
    }

    for (let i = 0; i < slots.length; i++) {
        const sx = x + i * (slotW + 1);
        const baseFg = slots[i].onCooldown ? "#666" : colors.player;
        const flashRatio = slots[i].readyFlash / READY_FLASH;
        const fg =
            flashRatio > 0 ? blendColor(baseFg, "#0fa", flashRatio) : baseFg;
        g = drawText(g, sx + SLOT_PAD, y, slots[i].name, fg);
        g = drawText(g, sx + SLOT_PAD, y + 1, slots[i].status, fg);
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

    g = drawSkillBar(g, character.skills, character.mana?.amount ?? Infinity);

    return g;
};
