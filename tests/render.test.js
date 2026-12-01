import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { makeGrid, setCell } from "../src/render/grid.js";
import { renderEntity } from "../src/render/entity.js";
import { buildGrid, renderToHtml } from "../src/render/renderer.js";

describe("render", () => {
    it("renderEntity by kind", () => {
        assert.equal(renderEntity({ kind: "character" }), "ME");
        assert.equal(
            renderEntity({ kind: "enemy", health: { amount: 10 } }),
            "EE",
        );
        assert.equal(
            renderEntity({ kind: "enemy", health: { amount: 0 } }),
            "XX",
        );
        assert.equal(renderEntity({ kind: "other" }), "??");
    });

    it("setCell places a value without mutating", () => {
        const grid = makeGrid(3, 2);
        const next = setCell(grid, 1, 1, "X");
        assert.equal(next.cells[1][1], "X");
        assert.equal(grid.cells[1][1], " _");
    });

    it("setCell ignores out-of-bounds", () => {
        const grid = makeGrid(3, 2);
        assert.deepEqual(setCell(grid, 5, 5, "X"), grid);
    });

    it("buildGrid places entities on the grid", () => {
        const world = {
            entities: [
                { kind: "character", position: { x: 0, y: 0 } },
                {
                    kind: "enemy",
                    position: { x: 2, y: 1 },
                    health: { amount: 5 },
                },
            ],
        };
        const grid = buildGrid(world, 4, 3);
        assert.equal(grid.cells[0][0], "ME");
        assert.equal(grid.cells[1][2], "EE");
    });

    it("renderToHtml wraps rows in a pre tag", () => {
        const grid = makeGrid(2, 1);
        const html = renderToHtml(grid);
        assert.ok(html.startsWith("<pre>"));
        assert.ok(html.endsWith("</pre>"));
    });
});
