import { afterEach, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { getCampusDateString } from "../utils/eventUtils";

vi.mock("../Context/AuthContext", () => ({ useAuth: () => ({ User: null }) }));
import Events from "../components/Events";

afterEach(() => vi.unstubAllGlobals());

it("keeps events dated today and hides events whose date has passed", async () => {
    const today = getCampusDateString();
    const yesterday = new Date(new Date(`${today}T00:00:00+05:30`).getTime() - 24 * 60 * 60 * 1000)
        .toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });
    const event = (id, date) => ({
        id, name: id, category: "Academic", subcategory: "Talk", organizer: "Club",
        description: "Campus event", date, day: "Today", startTime: "12:00", endTime: "14:00",
        location: "Library", requiresRegistration: false, totalRegistrations: 0
    });
    vi.stubGlobal("fetch", vi.fn(async url => ({
        ok: true,
        json: async () => String(url).endsWith("/events") ? [event("today-event", today), event("expired-event", yesterday)] : []
    })));
    render(<MemoryRouter><Events /></MemoryRouter>);
    expect(await screen.findByRole("heading", { name: "today-event" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "expired-event" })).not.toBeInTheDocument();
});
