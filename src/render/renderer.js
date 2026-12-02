import { makeGrid, setCell } from "./grid.js";
import { resolveCell } from "./entity.js";
import { resolveIndicatorCell } from "./indicator.js";
import { tileAt, renderTile } from "../systems/map.js";

export const buildGrid = (world, width, height, originX = 0, originY = 0) => {
    const grid = makeGrid(width, height);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const tile = tileAt(world.map, originX + x, originY + y);
            setCell(grid, x, y, renderTile(tile));
        }
    }
    for (const entity of world.entities) {
        const x = entity.position.x - originX;
        const y = entity.position.y - originY;
        if (x < 0 || x >= width || y < 0 || y >= height) continue;
        setCell(grid, x, y, resolveCell(entity));

        const indicator = resolveIndicatorCell(entity);
        if (indicator && y - 1 >= 0) setCell(grid, x, y - 1, indicator);
    }
    return grid;
};

// tight monospace pitch: glyphs sit flush like plain text, no per-cell padding
export const ADVANCE_RATIO = 0.6;
export const LINE_HEIGHT_FACTOR = 0.9;

const GRID_LINE = "rgba(255, 255, 255, 0.02)";

export const renderToCanvas = (ctx, grid, fontSize, winWidth, winHeight) => {
    const advance = ctx.measureText("M").width;
    const lineHeight = fontSize * LINE_HEIGHT_FACTOR;
    const w = grid.width * advance;
    const h = grid.height * lineHeight;
    const offsetX = (winWidth - w) / 2;
    const offsetY = (winHeight - h) / 2;

    ctx.clearRect(0, 0, winWidth, winHeight);
    ctx.save();
    ctx.translate(offsetX, offsetY);

    ctx.strokeStyle = GRID_LINE;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 1; x < grid.width; x++) {
        const px = Math.round(x * advance) + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, h);
    }
    for (let y = 1; y < grid.height; y++) {
        const py = Math.round(y * lineHeight) + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(w, py);
    }
    ctx.stroke();

    for (let y = 0; y < grid.height; y++) {
        for (let x = 0; x < grid.width; x++) {
            const cell = grid.cells[y][x];
            if (cell.text === " ") continue;
            ctx.fillStyle = cell.fg;
            ctx.fillText(cell.text, x * advance, y * lineHeight + fontSize / 2);
        }
    }

    ctx.restore();
};
