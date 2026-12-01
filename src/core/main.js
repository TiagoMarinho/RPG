import Character from "../entities/Character.js";
import { getRandomInt } from "../utilities/random.js";
import RenderEngine from "../engine/RenderEngine.js";
import Grid from "../engine/Grid.js";
import InputHandler, { actionsByName } from "../systems/InputHandler.js";
import Entity from "../entities/Entity.js";

const character = new Character();
character.position = { x: 0, y: 0 };

const grid = new Grid(50, 25);
const renderer = new RenderEngine();

const entities = [
    ...Array.from({ length: 20 }, () => {
        const entity = new Entity();
        entity.position = { x: getRandomInt(0, 49), y: getRandomInt(0, 24) };
        return entity;
    }),
    character,
];

const gameLoop = () => {
    if (actionsByName.get("moveUp").active) {
        --character.position.y;
        actionsByName.get("moveUp").active = false;
    }
    if (actionsByName.get("moveLeft").active) {
        --character.position.x;
        actionsByName.get("moveLeft").active = false;
    }
    if (actionsByName.get("moveDown").active) {
        ++character.position.y;
        actionsByName.get("moveDown").active = false;
    }
    if (actionsByName.get("moveRight").active) {
        ++character.position.x;
        actionsByName.get("moveRight").active = false;
    }

    grid.clear();
    for (const entity of entities)
        grid.set(entity.position.x, entity.position.y, entity.render());

    document.body.innerHTML = renderer.render(grid);
    requestAnimationFrame(gameLoop);
};

const inputHandler = new InputHandler();
inputHandler.listen();

gameLoop();
