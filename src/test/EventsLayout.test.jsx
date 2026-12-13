import { expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Navigate, Route, Routes } from "react-router-dom";
import EventsLayout from "../components/EventsLayout";

it("defaults to Explore Events and switches to the registered events tab", () => {
    render(<MemoryRouter initialEntries={["/events"]}><Routes>
        <Route path="/events" element={<EventsLayout />}>
            <Route index element={<Navigate to="exploreevents" replace />} />
            <Route path="exploreevents" element={<p>Explore Events page</p>} />
            <Route path="my-registrations" element={<p>Registered events page</p>} />
        </Route>
    </Routes></MemoryRouter>);

    expect(screen.getByText("Explore Events page")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explore Events" })).toHaveAttribute("aria-current", "page");
    fireEvent.click(screen.getByRole("link", { name: "Your Registered Events" }));
    expect(screen.getByText("Registered events page")).toBeInTheDocument();
});
