import { configureStore } from "@reduxjs/toolkit";
import locationReducer from "./locationSlice";
import locationsReducer from "./locationSlice";

export const store = configureStore({
    reducer: {
        location: locationReducer,
        locations: locationsReducer
    }
});