import ResourcePool from "../systems/ResourcePool.js";
import Stats from "../systems/Stats.js";
import Entity from "./Entity.js";

export default class Enemy extends Entity {
    health = new ResourcePool(30);
    stats = new Stats({ defense: 2 });

    render() {
        if (this.health.isEmpty()) return "XX";
        return "EE";
    }
}
