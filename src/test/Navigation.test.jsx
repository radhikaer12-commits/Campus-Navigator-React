import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import NavigationUI from "../components/NavigationUI";

test("navigation shows its start, destination, and exit button", () => {
    render(
        
            <NavigationUI
                currentLocation={{ name: "Library" }}
                selectedLocation={{ name: "Student Center" }}
                walkTime={5}
                isInfoOpen={false}
                setIsInfoOpen={() => {}}
                filtersOpen={false}
                setFiltersOpen={() => {}}
                setRoute={() => {}}
            />
    );

    expect(screen.getByText("Library")).toBeVisible();
    expect(screen.getByText("Student Center")).toBeVisible();
    expect(screen.getByText("5 minutes")).toHaveTextContent("5 minutes");
    expect(screen.getByRole("button", { name: "Exit" })).toBeInTheDocument();
});
