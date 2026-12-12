
import { it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import Filters from "../components/Filters";

const store = configureStore({
    reducer: {
        locations: (state = {
            items: [
                { id: 1, name: "Library", category: "library" },
                { id: 2, name: "Lab", category: "lab" }
            ]
        }) => state
    }
});

const props = {
    selectedCategory: "",
    setSelectedCategory: vi.fn(),
    filtersOpen: true,
    setFiltersOpen: vi.fn()
};

it("should display filter button", () => {
    render(
        <Provider store={store}>
            <Filters {...props} />
        </Provider>
    );

    expect(screen.getByRole("button", {
        name: "Close filters"
    })).toBeTruthy();
});

it("should display filter categories", () => {
    render(
        <Provider store={store}>
            <Filters {...props} />
        </Provider>
    );

    expect(screen.getByText("Library")).toBeTruthy();
    expect(screen.getByText("Lab")).toBeTruthy();
});

it("should select category when clicked", () => {
    render(
        <Provider store={store}>
            <Filters {...props} />
        </Provider>
    );

    fireEvent.click(screen.getByText("Library"));

    expect(props.setSelectedCategory).toHaveBeenCalledWith("library");
});
