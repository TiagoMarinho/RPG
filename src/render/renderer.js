import { makeGrid, setCell } from "./grid.js";
import { resolveCell } from "./entity.js";
import { tileAt, renderTile } from "../systems/map.js";

export const buildGrid = (world, width, height, originX = 0, originY = 0) => {
    let grid = makeGrid(width, height);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const tile = tileAt(world.map, originX + x, originY + y);
            grid = setCell(grid, x, y, renderTile(tile));
        }
    }
    for (const entity of world.entities) {
        const x = entity.position.x - originX;
        const y = entity.position.y - originY;
        if (x < 0 || x >= width || y < 0 || y >= height) continue;
        grid = setCell(grid, x, y, resolveCell(entity));
    }
    return grid;
};

export const renderToCanvas = (ctx, grid, cellWidth, cellHeight) => {
    ctx.clearRect(0, 0, grid.width * cellWidth, grid.height * cellHeight);
    for (let y = 0; y < grid.height; y++) {
        for (let x = 0; x < grid.width; x++) {
            const cell = grid.cells[y][x];
            ctx.fillStyle = cell.fg;
            ctx.fillText(cell.text, x * cellWidth, y * cellHeight + cellHeight);
        }
    }
};
