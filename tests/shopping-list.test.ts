import { describe, expect, it } from "vitest";
import { PATCH as changeAmount } from "@/app/api/list/amount/route";
import { PATCH as addIngredients } from "@/app/api/list/create-ingredients/route";
import { PATCH as addUnit } from "@/app/api/list/new-unit/route";
import { DELETE as deleteIngredient, GET as getList } from "@/app/api/list/route";
import { PATCH as toggleBought } from "@/app/api/list/shop-unit/route";
import { PATCH as removeUnit } from "@/app/api/list/unit-removal/route";
import { call } from "./support/api";
import { OTHER, OWNER } from "./support/data";

const ingredient = (name: string, amount: number) => ({
    name,
    media: "",
    units: { choice: "kg", amount, list: ["kg", "g"] },
});

async function add(...data: object[]) {
    return call(addIngredients, { body: { connection_id: OWNER, data } });
}

async function readList(connection_id = OWNER) {
    const { body } = await call(getList, { query: { connection_id, page_list: "1" } });
    return body.data.list_ingr;
}

async function addCarrot() {
    await add(ingredient("Carrot", 2));
    const [{ _id, units }] = await readList();
    return { ingredient_id: _id as string, unit_id: units[0]._id as string };
}

describe("shopping list", () => {
    it("adds an ingredient and shows it only to its owner", async () => {
        await add(ingredient("Carrot", 2));

        expect(await readList()).toMatchObject([
            { name: "Carrot", units: [{ choice: "kg", amount: 2, shop_unit: false }] },
        ]);
        expect(await readList(OTHER)).toEqual([]);
    });

    it("adds a second amount to the ingredient that is already in the list", async () => {
        await add(ingredient("Carrot", 2));
        await add(ingredient("Carrot", 0.5));

        const list = await readList();
        expect(list).toHaveLength(1);
        expect(list[0].units.map((unit: { amount: number }) => unit.amount)).toEqual([2, 0.5]);
    });

    it("adds what it can and names what it could not", async () => {
        const { status, body } = await add(ingredient("Carrot", 2), { name: "No amount" });

        expect(status).toBe(207);
        expect(body.notFound).toEqual(["No amount"]);
        expect(await readList()).toHaveLength(1);
    });

    it("marks an amount as bought and back", async () => {
        const ids = await addCarrot();

        await call(toggleBought, { body: { ...ids, shop_unit: false } });
        expect((await readList())[0].units[0].shop_unit).toBe(true);

        await call(toggleBought, { body: { ...ids, shop_unit: true } });
        expect((await readList())[0].units[0].shop_unit).toBe(false);
    });

    it("changes, adds and removes amounts", async () => {
        const { ingredient_id, unit_id } = await addCarrot();

        await call(changeAmount, { body: { ingredient_id, unit_id, amount: 5 } });
        await call(addUnit, {
            body: { ingredient_id, new_unit: { choice: "g", amount: 300, shop_unit: false } },
        });
        expect((await readList())[0].units).toMatchObject([
            { choice: "kg", amount: 5 },
            { choice: "g", amount: 300 },
        ]);

        await call(removeUnit, { body: { ingredient_id, unit_id } });
        expect((await readList())[0].units).toMatchObject([{ choice: "g", amount: 300 }]);
    });

    it("deletes an ingredient", async () => {
        const { ingredient_id } = await addCarrot();

        expect((await call(deleteIngredient, { body: { _id: ingredient_id } })).status).toBe(200);
        expect(await readList()).toEqual([]);
        expect((await call(deleteIngredient, { body: { _id: ingredient_id } })).status).toBe(404);
    });

    it.todo("lets only the owner change or delete an ingredient");
});
