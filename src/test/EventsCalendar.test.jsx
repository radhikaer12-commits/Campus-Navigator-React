import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { getCampusDateString } from "../utils/eventUtils";

vi.mock("../Context/AuthContext", () => ({ useAuth: () => ({ User: null }) }));
import EventsCalendar from "../components/EventsCalendar";

afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
});

it("groups events by date, marks multiple events, navigates months, and reuses registration", async () => {
    const today = getCampusDateString();
    const events = [
        {
            id: "event-open", name: "Open event", category: "Academic", date: today,
            startTime: "10:00", endTime: "11:00", location: "Library", requiresRegistration: true,
            registrationOpenAt: "2020-01-01T00:00:00Z", registrationCloseAt: "2099-01-01T23:59:00Z",
            totalRegistrations: 0, registrationCapacity: 10
        },
        { id: "event-free", name: "Free event", category: "Social", date: today, startTime: "12:00", location: "Quad", requiresRegistration: false }
    ];
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => events })));
    const currentMonth = new Date(`${today}T00:00:00`).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

    render(<MemoryRouter initialEntries={["/events/calendar"]}><Routes>
        <Route path="/events/calendar" element={<EventsCalendar />} />
        <Route path="/events/registeringuser" element={<p>Registration page</p>} />
    </Routes></MemoryRouter>);

    expect(await screen.findByRole("button", { name: /2 events/ })).toBeInTheDocument();
    expect(screen.getByText("Mon")).toBeInTheDocument();
    expect(screen.getByText("Sun")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /2 events/ }));
    expect(screen.getByRole("heading", { name: "Open event" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Free event" })).toBeInTheDocument();

    const monthHeading = () => screen.getAllByRole("heading", { level: 2 })[0];
    expect(monthHeading()).toHaveTextContent(currentMonth);
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(monthHeading()).not.toHaveTextContent(currentMonth);
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(monthHeading()).toHaveTextContent(currentMonth);
    fireEvent.click(screen.getByRole("button", { name: "Register Now" }));
    expect(await screen.findByText("Registration page")).toBeInTheDocument();
    expect(sessionStorage.getItem("pendingEventRegistration")).toBe("event-open");
});
