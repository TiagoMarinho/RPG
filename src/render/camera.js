export const computeViewport = (
    playerX,
    playerY,
    winWidth,
    winHeight,
    pitchX,
    pitchY,
) => {
    const width = Math.ceil(winWidth / pitchX);
    const height = Math.ceil(winHeight / pitchY);
    const originX = playerX - Math.floor(width / 2);
    const originY = playerY - Math.floor(height / 2);
    return { width, height, originX, originY };
};
