import { createWorld } from "./systems/spawn.js";
import { updateWorld } from "./world.js";
import { applyPlayerInput } from "./playerControl.js";
import {
    buildGrid,
    renderToCanvas,
    LINE_HEIGHT_FACTOR,
} from "./render/renderer.js";
import { computeViewport } from "./render/camera.js";
import { drawUi } from "./render/ui.js";
import { entityById } from "./systems/spatial.js";
import { makeInputState, pressKey, releaseKey, endFrame } from "./input.js";
import { camera } from "./config.js";

const MS_PER_SECOND = 1000;

export const createGame = () => {
    const { world: initialWorld, character } = createWorld();
    let world = initialWorld;

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    document.body.appendChild(canvas);

    let input = makeInputState();
    let moveAccumulator = 0;
    let lastTime = 0;
    let fontSize = 0;
    let advance = 0;

    const onKey = (down) => (e) => {
        input = down ? pressKey(input, e.code) : releaseKey(input, e.code);
    };
    window.addEventListener("keydown", onKey(true));
    window.addEventListener("keyup", onKey(false));

    const setupContext = () => {
        const pixelRatio = window.devicePixelRatio || 1;
        canvas.width = window.innerWidth * pixelRatio;
        canvas.height = window.innerHeight * pixelRatio;
        canvas.style.width = `${window.innerWidth}px`;
        canvas.style.height = `${window.innerHeight}px`;
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        fontSize = Math.floor(camera.cellSize * 0.85);
        context.font = `${fontSize}px "Courier New", monospace`;
        context.textBaseline = "middle";
        context.textAlign = "left";
        advance = context.measureText("M").width;
    };
    setupContext();
    window.addEventListener("resize", setupContext);

    const loop = (time) => {
        const dt = lastTime
            ? Math.min((time - lastTime) / MS_PER_SECOND, 0.1)
            : 0;
        lastTime = time;

        const playerResult = applyPlayerInput(
            world,
            input,
            dt,
            moveAccumulator,
            character.id,
        );
        world = updateWorld(playerResult.world, dt);
        moveAccumulator = playerResult.moveAccumulator;

        const player = entityById(world.entities, character.id);
        const originX = player ? player.position.x : 0;
        const originY = player ? player.position.y : 0;
        const pitchX = advance;
        const pitchY = fontSize * LINE_HEIGHT_FACTOR;
        const viewport = computeViewport(
            originX,
            originY,
            window.innerWidth,
            window.innerHeight,
            pitchX,
            pitchY,
        );

        let grid = buildGrid(
            world,
            viewport.width,
            viewport.height,
            viewport.originX,
            viewport.originY,
        );
        if (player) grid = drawUi(grid, player);
        renderToCanvas(
            context,
            grid,
            fontSize,
            advance,
            window.innerWidth,
            window.innerHeight,
        );

        input = endFrame(input);
        requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);

    return { getWorld: () => world };
};
