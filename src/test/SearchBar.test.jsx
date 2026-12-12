
import { it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import SearchBar from "../components/SearchBar";

const store = configureStore({
    reducer: {
        locations: (state = {
            items: [
                {
                    id: 1,
                    name: "Library",
                    description: "Books",
                    category: "library",
                    facilities: ["WiFi"]
                }
            ]
        }) => state
    }
});

const props = {
    search: "",
    setSearch: vi.fn(),
    setSelectedLocation: vi.fn(),
    setIsInfoOpen: vi.fn(),
    isFood: false,
    setOnFood: vi.fn(),
    setToastActive: vi.fn(),
    setToastContent: vi.fn(),
    isSearchBar: true,
    setSearchBar: vi.fn()
};

it("should display search bar", () => {
    render(
        <Provider store={store}>
            <SearchBar {...props} />
        </Provider>
    );

    expect(screen.getByRole("searchbox")).toBeTruthy();
});

it("should accept search input", () => {
    render(
        <Provider store={store}>
            <SearchBar {...props} />
        </Provider>
    );

    fireEvent.change(screen.getByRole("searchbox"), {
        target: { value: "Library" }
    });

    expect(props.setSearch).toHaveBeenCalled();
});

it("should show search result", () => {
    render(
        <Provider store={store}>
            <SearchBar {...props} search="Library" />
        </Provider>
    );

    expect(screen.getByText("Library")).toBeTruthy();
});
