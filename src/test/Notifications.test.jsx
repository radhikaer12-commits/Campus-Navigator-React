import { afterEach, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Notifications from "../components/Notifications";

afterEach(() => localStorage.clear());

it("renders the saved notification View action as in-app navigation", () => {
    localStorage.setItem("profile-user-student-1-campus-notifications", JSON.stringify([{
        id: "notice-1", message: "Registration confirmed", dateTime: "Today", read: false,
        action: { label: "View", to: "/events/my-registrations" }
    }]));
    render(<MemoryRouter initialEntries={["/"]}><Routes>
        <Route path="/" element={<Notifications User={{ id: "student-1" }} />} />
        <Route path="/events/my-registrations" element={<p>My registrations route</p>} />
    </Routes></MemoryRouter>);
    fireEvent.click(screen.getByRole("link", { name: "View" }));
    expect(screen.getByText("My registrations route")).toBeInTheDocument();
});
