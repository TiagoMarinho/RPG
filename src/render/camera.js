import { camera } from "../config.js";

export const computeViewport = (playerX, playerY, winWidth, winHeight) => {
    const cellSize = camera.cellSize;
    const width = Math.ceil(winWidth / cellSize);
    const height = Math.ceil(winHeight / cellSize);
    const originX = playerX - Math.floor(width / 2);
    const originY = playerY - Math.floor(height / 2);
    const offsetX = (winWidth - width * cellSize) / 2;
    const offsetY = (winHeight - height * cellSize) / 2;
    return { width, height, originX, originY, offsetX, offsetY, cellSize };
};
