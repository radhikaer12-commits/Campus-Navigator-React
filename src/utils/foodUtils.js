export function filterFoodItems(items, foodFilter) {
    if (foodFilter === "veg") return items.filter(item => item.isVeg);
    if (foodFilter === "nonveg") return items.filter(item => !item.isVeg);
    return items;
}
