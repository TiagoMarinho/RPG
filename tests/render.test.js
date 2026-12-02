import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { makeGrid, setCell } from "../src/render/grid.js";
import { renderEntity, resolveCell } from "../src/render/entity.js";
import { applyTint, updateTint } from "../src/systems/tint.js";
import { blendColor, parseColor, toHex } from "../src/util/color.js";
import { buildGrid, renderToCanvas } from "../src/render/renderer.js";
import {
    makeMap,
    tileAt,
    isWalkable,
    isOccupied,
    renderTile,
} from "../src/systems/map.js";
import { buildIndex } from "../src/systems/spatial.js";

describe("render", () => {
    it("renderEntity by kind", () => {
        assert.deepEqual(renderEntity({ kind: "character" }), {
            text: "@",
            fg: "#4af",
        });
        assert.deepEqual(
            renderEntity({ kind: "enemy", health: { amount: 10 } }),
            { text: "E", fg: "#f55" },
        );
        assert.deepEqual(
            renderEntity({ kind: "enemy", health: { amount: 0 } }),
            { text: "X", fg: "#666" },
        );
        assert.deepEqual(renderEntity({ kind: "other" }), {
            text: "?",
            fg: "#888",
        });
    });

    it("resolveCell blends tint color by remaining fraction", () => {
        const base = { kind: "enemy", health: { amount: 10 } };
        assert.deepEqual(resolveCell(base), { text: "E", fg: "#f55" });

        const tinted = applyTint(base, "damage");
        assert.equal(resolveCell(tinted).fg, "#f00");

        const half = updateTint(tinted, 0.2);
        assert.ok(resolveCell(half).fg !== "#f55");
    });

    it("updateTint removes tint when expired", () => {
        const entity = applyTint({ id: "a" }, "damage");
        const updated = updateTint(entity, 2);
        assert.equal(updated.tint, undefined);
    });

    it("setCell places a value without mutating", () => {
        const grid = makeGrid(3, 2);
        const next = setCell(grid, 1, 1, { text: "X", fg: "#fff" });
        assert.deepEqual(next.cells[1][1], { text: "X", fg: "#fff" });
        assert.equal(grid.cells[1][1], null);
    });

    it("setCell ignores out-of-bounds", () => {
        const grid = makeGrid(3, 2);
        assert.deepEqual(setCell(grid, 5, 5, "X"), grid);
    });

    it("buildGrid places map tiles and entities", () => {
        const worldMap = makeMap();
        const world = {
            map: worldMap,
            entities: [{ kind: "character", position: { x: 2, y: 2 } }],
        };
        const grid = buildGrid(world, 5, 4, 0, 0);
        assert.equal(grid.cells[2][2].text, "@");
        assert.equal(grid.cells[2][3].text, " ");
    });

    it("buildGrid applies camera origin offset", () => {
        const worldMap = makeMap();
        const world = {
            map: worldMap,
            entities: [{ kind: "character", position: { x: 10, y: 10 } }],
        };
        const grid = buildGrid(world, 5, 5, 8, 8);
        assert.equal(grid.cells[2][2].text, "@");
    });

    it("renderToCanvas draws non-space cells", () => {
        const worldMap = makeMap();
        const world = {
            map: worldMap,
            entities: [{ kind: "character", position: { x: 1, y: 1 } }],
        };
        const grid = buildGrid(world, 3, 2, 0, 0);
        const fills = [];
        const ctx = {
            clearRect: () => {},
            save: () => {},
            restore: () => {},
            translate: () => {},
            beginPath: () => {},
            moveTo: () => {},
            lineTo: () => {},
            stroke: () => {},
            measureText: () => ({ width: 10 }),
            set fillStyle(v) {
                fills.push(v);
            },
            get fillStyle() {
                return "";
            },
            set strokeStyle(v) {},
            set lineWidth(v) {},
            fillText: () => {},
        };
        renderToCanvas(ctx, grid, 16);
        assert.equal(fills.length, 1);
    });
});

describe("map", () => {
    it("makeMap creates open map", () => {
        const m = makeMap();
        assert.equal(m.tiles[0][0], ".");
        assert.equal(m.tiles[m.height - 1][m.width - 1], ".");
    });

    it("tileAt returns # out of bounds", () => {
        const m = makeMap();
        assert.equal(tileAt(m, -1, 0), "#");
        assert.equal(tileAt(m, m.width, 0), "#");
    });

    it("isWalkable rejects out of bounds", () => {
        const m = makeMap();
        assert.equal(isWalkable(m, -1, 5), false);
        assert.equal(isWalkable(m, 5, 5), true);
    });

    it("isOccupied detects an entity on a tile", () => {
        const entities = [
            { id: 1, position: { x: 3, y: 4 } },
            { id: 2, position: { x: 9, y: 9 } },
        ];
        const world = { entities, index: buildIndex(entities) };
        assert.equal(isOccupied(world, 3, 4), true);
        assert.equal(isOccupied(world, 0, 0), false);
        assert.equal(isOccupied(world, 3, 4, 1), false);
    });

    it("renderTile returns styled cell", () => {
        assert.deepEqual(renderTile("#"), { text: "#", fg: "#555" });
        assert.deepEqual(renderTile("."), { text: " ", fg: "#1a1a2e" });
    });
});

describe("color utils", () => {
    it("parseColor handles short and long hex", () => {
        assert.deepEqual(parseColor("#f00"), [255, 0, 0]);
        assert.deepEqual(parseColor("#ff0000"), [255, 0, 0]);
    });

    it("blendColor interpolates", () => {
        assert.equal(blendColor("#000000", "#ffffff", 0.5), "#808080");
        assert.equal(blendColor("#000000", "#ffffff", 1), "#ffffff");
        assert.equal(blendColor("#000000", "#ffffff", 0), "#000000");
    });

    it("toHex roundtrips", () => {
        assert.equal(toHex([255, 0, 128]), "#ff0080");
    });
});
