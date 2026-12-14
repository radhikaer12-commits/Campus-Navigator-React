import { it, expect } from "vitest";
import locationsReducer, { setSelectedLocation } from "../redux/locationsSlice";

it("sets the library as the selected location", () => {
    const library = { id: "library", name: "Central Library" };
    const action = setSelectedLocation(library);
    const state = locationsReducer(undefined, action);

    expect(state.selectedLocation).toEqual(library);
});
