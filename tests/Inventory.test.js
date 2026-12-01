import { describe, it } from "node:test";
import assert from "node:assert/strict";
import Inventory from "../src/systems/Inventory.js";

const stackableItem = { id: "sword", name: "Sword", isStackable: true };
const uniqueItem = { id: "armor", name: "Armor", isStackable: false };

describe("Inventory", () => {
    it("starts empty", () => {
        const inv = new Inventory();
        assert.equal(inv.getFormattedInventory().length, 0);
    });

    it("adds a stackable item", () => {
        const inv = new Inventory();
        inv.addItem(stackableItem, 5);
        assert.equal(inv.countId("sword"), 5);
    });

    it("stacks up to max stack size", () => {
        const inv = new Inventory();
        inv.addItem(stackableItem, 150);
        const slots = inv.getFormattedInventory();
        assert.equal(slots.length, 2);
        assert.equal(slots[0].quantity, 99);
        assert.equal(slots[1].quantity, 51);
    });

    it("adds non-stackable items one per slot", () => {
        const inv = new Inventory();
        inv.addItem(uniqueItem, 3);
        assert.equal(inv.countId("armor"), 3);
        const slots = inv.getFormattedInventory();
        assert.equal(slots.length, 3);
        assert.ok(slots.every((s) => s.quantity === 1));
    });

    it("merges into existing stack", () => {
        const inv = new Inventory();
        inv.addItem(stackableItem, 50);
        inv.addItem(stackableItem, 20);
        const slots = inv.getFormattedInventory();
        assert.equal(slots.length, 1);
        assert.equal(slots[0].quantity, 70);
    });

    it("removeItemByIndex removes partial stack", () => {
        const inv = new Inventory();
        inv.addItem(stackableItem, 10);
        const removed = inv.removeItemByIndex(0, 4);
        assert.equal(removed.quantity, 4);
        assert.equal(inv.countId("sword"), 6);
    });

    it("removeItemByIndex clears slot when removing full stack", () => {
        const inv = new Inventory();
        inv.addItem(stackableItem, 10);
        const removed = inv.removeItemByIndex(0, 10);
        assert.equal(removed.quantity, 10);
        assert.equal(inv.countId("sword"), 0);
    });

    it("removeItemById removes across multiple slots", () => {
        const inv = new Inventory();
        inv.addItem(stackableItem, 150);
        const removed = inv.removeItemById("sword", 120);
        assert.equal(removed.quantity, 120);
        assert.equal(inv.countId("sword"), 30);
    });

    it("removeItemById returns null if not enough", () => {
        const inv = new Inventory();
        inv.addItem(stackableItem, 10);
        const removed = inv.removeItemById("sword", 999);
        assert.equal(removed, null);
    });

    it("containsId checks minimum quantity", () => {
        const inv = new Inventory();
        inv.addItem(stackableItem, 5);
        assert.ok(inv.containsId("sword", 5));
        assert.ok(inv.containsId("sword", 3));
        assert.ok(!inv.containsId("sword", 6));
    });

    it("throws on invalid addItem arguments", () => {
        const inv = new Inventory();
        assert.throws(() => inv.addItem(null, 1));
        assert.throws(() => inv.addItem(stackableItem, 0));
        assert.throws(() => inv.addItem(stackableItem, -1));
    });

    it("handles full inventory gracefully", () => {
        const inv = new Inventory();
        for (let i = 0; i < 20; i++)
            inv.addItem(
                { id: `item${i}`, name: `Item ${i}`, isStackable: false },
                1,
            );
        inv.addItem(uniqueItem, 1);
        assert.equal(inv.countId("armor"), 0);
    });
});
