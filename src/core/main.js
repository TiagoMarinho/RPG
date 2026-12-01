import Character from "../entities/Character.js";
import { getRandomInt } from "../utilities/random.js";
import RenderEngine from "../engine/RenderEngine.js";
import Grid from "../engine/Grid.js";
import InputHandler, { actionsByName } from "../systems/InputHandler.js";
import Entity from "../entities/Entity.js";
import World from "../world/World.js";

const character = new Character();
character.position = { x: 0, y: 0 };

const world = new World();
world.add(character);
for (let i = 0; i < 20; i++) {
    const entity = new Entity();
    entity.position = { x: getRandomInt(0, 49), y: getRandomInt(0, 24) };
    world.add(entity);
}

const grid = new Grid(50, 25);
const renderer = new RenderEngine();

const inputHandler = new InputHandler();
inputHandler.listen();

let lastTime = 0;

function update(dt) {
    const up = actionsByName.get("moveUp");
    const left = actionsByName.get("moveLeft");
    const down = actionsByName.get("moveDown");
    const right = actionsByName.get("moveRight");

    if (up.justPressed) --character.position.y;
    if (left.justPressed) --character.position.x;
    if (down.justPressed) ++character.position.y;
    if (right.justPressed) ++character.position.x;

    world.update(dt);
}

function render() {
    grid.clear();
    for (const entity of world.entities)
        grid.set(entity.position.x, entity.position.y, entity.render());
    document.body.innerHTML = renderer.render(grid);
}

function gameLoop(time) {
    const dt = lastTime ? (time - lastTime) / 1000 : 0;
    lastTime = time;

    update(dt);
    render();
    inputHandler.endFrame();
    requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
