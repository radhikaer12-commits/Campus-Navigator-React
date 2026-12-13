import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { getCampusDateString } from "../utils/eventUtils";

vi.mock("../Context/AuthContext", () => ({ useAuth: () => ({ User: null }) }));
import Events from "../components/Events";

afterEach(() => vi.unstubAllGlobals());

it("filters events by open, closed, and no-registration status", async () => {
    const today = getCampusDateString();
    const base = {
        category: "Academic", subcategory: "Talk", organizer: "Club", description: "Campus event",
        date: today, day: "Today", startTime: "12:00", endTime: "14:00", location: "Library",
        totalRegistrations: 0, registrationCapacity: 10, requiresRegistration: true,
        registrationOpenAt: "2020-01-01T00:00:00Z"
    };
    const events = [
        { ...base, id: "open-event", name: "Open event", registrationCloseAt: "2099-01-01T23:59:00Z" },
        { ...base, id: "closed-event", name: "Closed event", registrationCloseAt: "2020-01-01T23:59:00Z" },
        { ...base, id: "free-event", name: "No-registration event", requiresRegistration: false, registrationCloseAt: null }
    ];
    vi.stubGlobal("fetch", vi.fn(async url => ({
        ok: true,
        json: async () => String(url).endsWith("/events") ? events : []
    })));
    render(<MemoryRouter><Events /></MemoryRouter>);
    const filter = await screen.findByRole("combobox", { name: "Filter by registration" });

    fireEvent.change(filter, { target: { value: "open" } });
    expect(screen.getByRole("heading", { name: "Open event" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Closed event" })).not.toBeInTheDocument();

    fireEvent.change(filter, { target: { value: "closed" } });
    expect(screen.getByRole("heading", { name: "Closed event" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Open event" })).not.toBeInTheDocument();

    fireEvent.change(filter, { target: { value: "not-required" } });
    expect(screen.getByRole("heading", { name: "No-registration event" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Closed event" })).not.toBeInTheDocument();
});
