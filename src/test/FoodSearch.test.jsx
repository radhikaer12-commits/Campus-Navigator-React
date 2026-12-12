import { useState } from "react";
import { expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import locationsReducer from "../redux/locationSlice";
import SearchBar from "../components/SearchBar";

it("shows food outlets that match the food search", () => {
    const store = configureStore({
        reducer: { locations: locationsReducer }
    });
    const Harness = () => {
        const [search, setSearch] = useState("");
        return (
            <SearchBar
                search={search}
                setSearch={setSearch}
                setSelectedLocation={() => {}}
                setIsInfoOpen={() => {}}
                isFood
                setOnFood={() => {}}
                setToastActive={() => {}}
                setToastContent={() => {}}
                isSearchBar
                setSearchBar={() => {}}
            />
        );
    };

    render(
        <Provider store={store}>
            <Harness />
        </Provider>
    );

    fireEvent.change(screen.getByPlaceholderText("Search food..."), {
        target: { value: "Chicken Burger" }
    });

    expect(screen.getByText("Grab & Go")).toBeInTheDocument();
});
