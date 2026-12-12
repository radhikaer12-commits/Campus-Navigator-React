import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import locationReducer from "../redux/locationSlice";
import Map from "../components/Map";

afterEach(() => vi.unstubAllGlobals());

it("selects a building when its map shape is clicked", async () => {
    const library = { id: "library", name: "Central Library", category: "academic" };
    const store = configureStore({
        reducer: { location: locationReducer },
        preloadedState: {
            location: { items: [library], selectedLocation: null, loading: false, error: null }
        }
    });
    const onLocationSelect = vi.fn();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
        ok: true,
        text: async () => '<svg><rect id="library" class="location"></rect></svg>'
    }));

    const { container } = render(
        <Provider store={store}>
            <Map onLocationSelect={onLocationSelect} />
        </Provider>
    );

    await waitFor(() => expect(container.querySelector("#library")).toHaveClass("highlight"));
    fireEvent.click(container.querySelector("#library"));

    expect(onLocationSelect).toHaveBeenCalledWith(library);
});
