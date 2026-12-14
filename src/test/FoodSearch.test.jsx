import { it, expect } from "vitest";
import { filterFoodItems } from "../utils/foodUtils";

it("shows only vegetarian food when veg is selected", () => {

    const foodItems = [
        { name: "Paneer Roll", isVeg: true },
        { name: "Chicken Roll", isVeg: false },
        { name: "Veg Burger", isVeg: true },
        { name: "Chicken Pizza", isVeg: false }
    ];

    const result = filterFoodItems(foodItems, "veg");

    expect(result.length).toBe(2);
    expect(result[0].name).toBe("Paneer Roll");
    expect(result[1].name).toBe("Veg Burger");

    expect(result.every(item => item.isVeg)).toBe(true);
});

it("shows only non-vegetarian food when nonveg is selected", () => {

    const foodItems = [
        { name: "Paneer Roll", isVeg: true },
        { name: "Chicken Roll", isVeg: false },
        { name: "Veg Burger", isVeg: true },
        { name: "Chicken Pizza", isVeg: false }
    ];

    const result = filterFoodItems(foodItems, "nonveg");
    expect(result.length).toBe(2);
    expect(result[0].name).toBe("Chicken Roll");
    expect(result[1].name).toBe("Chicken Pizza");

    expect(result.every(item => !item.isVeg)).toBe(true);
});