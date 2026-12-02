import { makeGrid, setCell } from "./grid.js";
import { resolveCell } from "./entity.js";
import { resolveIndicatorCell } from "./indicator.js";
import { tileAt, renderTile } from "../systems/map.js";
import { colors } from "../config.js";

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

export const LINE_HEIGHT_FACTOR = 0.9;

const GRID_LINE = "rgba(255, 255, 255, 0.02)";

export const renderToCanvas = (
    context,
    grid,
    fontSize,
    advance,
    windowWidth,
    windowHeight,
) => {
    const lineHeight = fontSize * LINE_HEIGHT_FACTOR;
    const w = grid.width * advance;
    const h = grid.height * lineHeight;
    const offsetX = (windowWidth - w) / 2;
    const offsetY = (windowHeight - h) / 2;

    context.clearRect(0, 0, windowWidth, windowHeight);
    context.save();
    context.translate(offsetX, offsetY);

    context.fillStyle = colors.empty;
    context.fillRect(0, 0, w, h);

    context.strokeStyle = GRID_LINE;
    context.lineWidth = 1;
    context.beginPath();
    for (let x = 1; x < grid.width; x++) {
        const px = Math.round(x * advance) + 0.5;
        context.moveTo(px, 0);
        context.lineTo(px, h);
    }
    for (let y = 1; y < grid.height; y++) {
        const py = Math.round(y * lineHeight) + 0.5;
        context.moveTo(0, py);
        context.lineTo(w, py);
    }
    context.stroke();

    for (let y = 0; y < grid.height; y++) {
        for (let x = 0; x < grid.width; x++) {
            const cell = grid.cells[y][x];
            if (cell.text === " ") continue;
            context.fillStyle = cell.fg;
            context.fillText(
                cell.text,
                x * advance,
                y * lineHeight + fontSize / 2,
            );
        }
    }

    context.restore();
};
