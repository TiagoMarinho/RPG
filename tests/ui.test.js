import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { drawUi } from "../src/render/ui.js";
import { makeGrid, setCell } from "../src/render/grid.js";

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
    it("stamps HP bar at the top-left", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        assert.equal(g.cells[1][1].text, "H");
        assert.equal(g.cells[1][2].text, "P");
        assert.equal(g.cells[1][4].text, "[");
        assert.equal(g.cells[1][5].text, "#");
        assert.equal(g.cells[1][15].text, "]");
    });

    it("stamps MP bar below HP", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        assert.equal(g.cells[2][1].text, "M");
        assert.equal(g.cells[2][2].text, "P");
    });

    it("shows level and gold on the third row", () => {
        const grid = makeGrid(40, 20);
        const g = drawUi(grid, makeCharacter());
        const row3 = g.cells[3]
            .slice(1, 20)
            .map((c) => c?.text ?? " ")
            .join("");
        assert.match(row3, /Lv 3/);
        assert.match(row3, /Gold 42/);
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

    it("does not write outside grid bounds", () => {
        const grid = makeGrid(5, 3);
        const g = drawUi(grid, makeCharacter());
        for (const row of g.cells) {
            for (const cell of row) {
                assert.ok(cell === null || typeof cell.text === "string");
            }
        }
    });
});
