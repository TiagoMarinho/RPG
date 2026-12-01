import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    makeInventory,
    addItem,
    removeItem,
    countItem,
} from "../src/systems/inventory.js";

const sword = { id: "sword", name: "Sword", isStackable: false };
const crystal = { id: "crystal", name: "Crystal", isStackable: true };

describe("inventory", () => {
    it("starts empty", () => {
        const inv = makeInventory();
        assert.ok(inv.every((s) => s === null));
    });

    it("adds a non-stackable item to an empty slot", () => {
        const { inventory } = addItem(makeInventory(), sword, 1);
        assert.equal(inventory[0].item.id, "sword");
        assert.equal(inventory[0].quantity, 1);
    });

    it("stacks stackable items", () => {
        const { inventory } = addItem(makeInventory(), crystal, 50);
        assert.equal(inventory[0].quantity, 50);
    });

    it("splits stackable items across slots beyond max stack", () => {
        const { inventory } = addItem(makeInventory(), crystal, 150);
        assert.equal(inventory[0].quantity, 99);
        assert.equal(inventory[1].quantity, 51);
    });

    it("reports overflow when inventory is full", () => {
        let inv = makeInventory();
        for (let i = 0; i < 20; i++) {
            inv = addItem(
                inv,
                { id: `item${i}`, isStackable: false },
                1,
            ).inventory;
        }
        const { overflow } = addItem(inv, sword, 1);
        assert.equal(overflow, 1);
    });

    it("removeItem returns removed and updates slot", () => {
        const inv = addItem(makeInventory(), crystal, 10).inventory;
        const { inventory, removed } = removeItem(inv, 0, 4);
        assert.equal(removed.quantity, 4);
        assert.equal(inventory[0].quantity, 6);
    });

    it("removeItem clears slot when fully removed", () => {
        const inv = addItem(makeInventory(), crystal, 5).inventory;
        const { inventory } = removeItem(inv, 0, 5);
        assert.equal(inventory[0], null);
    });

    it("countItem sums quantity across slots", () => {
        const inv = addItem(makeInventory(), crystal, 150).inventory;
        assert.equal(countItem(inv, "crystal"), 150);
    });

    it("does not mutate the original inventory", () => {
        const inv = makeInventory();
        addItem(inv, sword, 1);
        assert.equal(inv[0], null);
    });
});
