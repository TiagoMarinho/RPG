export const computeViewport = (
    playerX,
    playerY,
    windowWidth,
    windowHeight,
    pitchX,
    pitchY,
) => {
    const width = Math.ceil(windowWidth / pitchX);
    const height = Math.ceil(windowHeight / pitchY);
    const originX = playerX - Math.floor(width / 2);
    const originY = playerY - Math.floor(height / 2);
    return { width, height, originX, originY };
};
