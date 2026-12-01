import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    makeInventory,
    addItem,
    removeItem,
    countItem,
} from "../src/systems/inventory.js";

const MAX_SLOTS = 5;
const MAX_STACK = 99;
const inv = () => makeInventory(MAX_SLOTS, MAX_STACK);

const sword = { id: "sword", name: "Sword", isStackable: false };
const crystal = { id: "crystal", name: "Crystal", isStackable: true };

describe("inventory", () => {
    it("starts empty", () => {
        const i = inv();
        assert.ok(i.slots.every((s) => s === null));
        assert.equal(i.maxStack, MAX_STACK);
    });

    it("adds a non-stackable item to an empty slot", () => {
        const { inventory } = addItem(inv(), sword, 1);
        assert.equal(inventory.slots[0].item.id, "sword");
        assert.equal(inventory.slots[0].quantity, 1);
    });

    it("stacks stackable items", () => {
        const { inventory } = addItem(inv(), crystal, 50);
        assert.equal(inventory.slots[0].quantity, 50);
    });

    it("splits stackable items across slots beyond max stack", () => {
        const small = makeInventory(5, 10);
        const { inventory } = addItem(small, crystal, 25);
        assert.equal(inventory.slots[0].quantity, 10);
        assert.equal(inventory.slots[1].quantity, 10);
        assert.equal(inventory.slots[2].quantity, 5);
    });

    it("reports overflow when inventory is full", () => {
        let i = inv();
        for (let n = 0; n < MAX_SLOTS; n++)
            i = addItem(i, { id: `item${n}`, isStackable: false }, 1).inventory;
        const { overflow } = addItem(i, sword, 1);
        assert.equal(overflow, 1);
    });

    it("removeItem returns removed and updates slot", () => {
        const i = addItem(inv(), crystal, 10).inventory;
        const { inventory, removed } = removeItem(i, 0, 4);
        assert.equal(removed.quantity, 4);
        assert.equal(inventory.slots[0].quantity, 6);
    });

    it("removeItem clears slot when fully removed", () => {
        const i = addItem(inv(), crystal, 5).inventory;
        const { inventory } = removeItem(i, 0, 5);
        assert.equal(inventory.slots[0], null);
    });

    it("countItem sums quantity across slots", () => {
        const small = makeInventory(5, 10);
        const i = addItem(small, crystal, 25).inventory;
        assert.equal(countItem(i, "crystal"), 25);
    });

    it("does not mutate the original inventory", () => {
        const i = inv();
        addItem(i, sword, 1);
        assert.equal(i.slots[0], null);
    });
});
