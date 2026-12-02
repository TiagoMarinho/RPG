import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { drawUi } from "../src/render/ui.js";
import { makeGrid } from "../src/render/grid.js";
import { KINDS } from "../src/config.js";

const makeCharacter = (overrides = {}) => ({
    id: 1,
    kind: KINDS.character,
    position: { x: 5, y: 5 },
    health: { amount: 80 },
    mana: { amount: 30 },
    stats: { base: { maxHealth: 100, maxMana: 50 } },
    leveling: {
        experience: 200,
        experiencePerLevel: 100,
        minLevel: 1,
        maxLevel: 100,
    },
    gold: 42,
    skills: [
        {
            name: "attack",
            manaCost: 5,
            cooldownRemaining: 0,
            cooldown: 0.5,
        },
    ],
    ...overrides,
});

const rowText = (g, y) => g.cells[y].map((c) => c?.text ?? " ").join("");

describe("drawUi", () => {
    it("draws bracket border on every row", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        const w = g.cells[1].findLastIndex((c) => c?.text === "]");
        assert.equal(g.cells[1][1].text, "[");
        assert.equal(g.cells[1][w].text, "]");
        assert.equal(g.cells[2][1].text, "[");
        assert.equal(g.cells[2][w].text, "]");
        assert.equal(g.cells[3][1].text, "[");
        assert.equal(g.cells[3][w].text, "]");
    });

    it("shows HP bar with proportional fill", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter({ health: { amount: 50 } }));
        const row = rowText(g, 1);
        const barMatch = row.match(/HP \[(.*?)\]/);
        assert.equal(barMatch[1].replace(/\./g, "").length, 5);
    });

    it("shows MP bar on the second row", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        assert.match(rowText(g, 2), /MP \[/);
    });

    it("shows level and gold on the third row", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        const row = rowText(g, 3);
        assert.match(row, /Lv 3/);
        assert.match(row, /Gold 42/);
    });

    it("sizes panel to fit content with no extra right padding", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        const cells = g.cells[1];
        const bracketIdx = cells.findIndex((c) => c?.text === "]");
        assert.notEqual(cells[bracketIdx - 1].text, " ");
    });

    it("draws skill name on first row of the bar", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        const row1 = rowText(g, 17);
        assert.match(row1, /attack/);
    });

    it("shows ready status on second row", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        const row2 = rowText(g, 18);
        assert.match(row2, /ready/);
    });

    it("shows cooldown on second row when on cooldown", () => {
        const grid = makeGrid(40, 20);
        const char = makeCharacter({
            skills: [
                {
                    name: "attack",
                    manaCost: 5,
                    cooldownRemaining: 0.3,
                    cooldown: 0.5,
                },
            ],
        });
        const g = drawUi(grid, char);
        const row2 = rowText(g, 18);
        assert.match(row2, /0\.3s/);
    });

    it("shows no mana when mana is insufficient", () => {
        const grid = makeGrid(40, 20);
        const char = makeCharacter({ mana: { amount: 2 } });
        const g = drawUi(grid, char);
        const row2 = rowText(g, 18);
        assert.match(row2, /no mana/);
    });

    it("returns grid unchanged when character is null", () => {
        const grid = makeGrid(10, 5);
        const g = drawUi(grid, null);
        assert.equal(g, grid);
    });
});
