import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("../Context/AuthContext", () => ({
    useAuth: () => ({ User: null })
}));

import Events from "../components/Events";

afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
});

it("schedules a reminder for an event that does not require registration", async () => {
    const event = {
        id: "evt-test",
        name: "Coding Night",
        category: "Academic",
        subcategory: "Workshop",
        organizer: "Student Club",
        description: "A campus coding event.",
        date: "2099-01-01",
        day: "Thursday",
        startTime: "12:00",
        endTime: "14:00",
        location: "Library",
        requiresRegistration: false,
        totalRegistrations: 0,
        registrationCapacity: null,
        registrationOpenAt: null,
        registrationCloseAt: null
    };
    vi.stubGlobal("fetch", vi.fn().mockImplementation(url => Promise.resolve({
        ok: true,
        json: async () => String(url).endsWith("/events") ? [event] : []
    })));

    render(<MemoryRouter><Events /></MemoryRouter>);
    fireEvent.click(await screen.findByRole("button", { name: "Notify Me" }));

    expect(await screen.findByRole("dialog")).toHaveTextContent(
        "You will be notified 30 minutes before Coding Night starts."
    );
    expect(localStorage.getItem("profile-guest-event-reminders")).toContain("event-start");
});
