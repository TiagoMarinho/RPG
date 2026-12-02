import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { drawUi } from "../src/render/ui.js";
import { makeGrid } from "../src/render/grid.js";

const makeCharacter = (overrides = {}) => ({
    id: 1,
    kind: "character",
    position: { x: 5, y: 5 },
    health: { amount: 80 },
    mana: { amount: 30 },
    stats: { base: { maxHealth: 100, maxMana: 50 } },
    leveling: { level: 3, experience: 450 },
    gold: 42,
    ...overrides,
});

describe("drawUi", () => {
    it("draws bracket border around the panel", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        assert.equal(g.cells[1][1].text, "[");
        assert.equal(g.cells[1][26].text, "]");
        assert.equal(g.cells[3][1].text, "[");
        assert.equal(g.cells[3][26].text, "]");
    });

    it("fills panel background with empty color", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        assert.equal(g.cells[3][20].text, " ");
        assert.equal(g.cells[3][20].fg, "#1a1a2e");
    });

    it("shows HP label and bar on the first row", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        assert.equal(g.cells[1][2].text, "H");
        assert.equal(g.cells[1][3].text, "P");
        assert.equal(g.cells[1][5].text, "#");
    });

    it("shows MP label and bar on the second row", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        assert.equal(g.cells[2][2].text, "M");
        assert.equal(g.cells[2][3].text, "P");
    });

    it("shows level and gold on the third row", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        const row = g.cells[3]
            .slice(2, 20)
            .map((c) => c?.text ?? " ")
            .join("");
        assert.match(row, /Lv 3/);
        assert.match(row, /Gold 42/);
    });

    it("fills HP bar proportionally", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter({ health: { amount: 50 } }));
        const barCells = g.cells[1].slice(5, 15).map((c) => c?.text ?? " ");
        const filled = barCells.filter((c) => c === "#").length;
        assert.equal(filled, 5);
    });

    it("returns grid unchanged when character is null", () => {
        const grid = makeGrid(10, 5);
        const g = drawUi(grid, null);
        assert.equal(g, grid);
    });
});
