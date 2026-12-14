
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Fetch locations from JSON Server
export const fetchLocations = createAsyncThunk(
    "locations/fetchLocations",
    async (_, { rejectWithValue }) => {
        try {
            const response = await fetch(
                "https://campus-navigator-react-production.up.railway.app/locations"
            );

            if (!response.ok) {
                throw new Error("Failed to fetch locations");
            }

            return await response.json();

        } catch (error) {
            return rejectWithValue(error.message);
        }
    }
);

const locationsSlice = createSlice({
    name: "locations",

    initialState: {
        items: [],
        selectedLocation: null,
        loading: false,
        error: null
    },

    reducers: {
        setSelectedLocation: (state, action) => {
            state.selectedLocation = action.payload;
        },

        clearSelectedLocation: (state) => {
            state.selectedLocation = null;
        },

        clearLocations: (state) => {
            state.items = [];
        }
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchLocations.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(fetchLocations.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload;
            })

            .addCase(fetchLocations.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const {
    setSelectedLocation,
    clearSelectedLocation,
    clearLocations
} = locationsSlice.actions;

export default locationsSlice.reducer;
