import { afterEach, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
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
        "You will be notified 5 minutes before Coding Night starts."
    );
    expect(localStorage.getItem("profile-guest-event-reminders")).toContain("event-start");
});

it("schedules event-start reminders five minutes before the event and registration-open reminders once", async () => {
    const futureEvent = {
        id: "reminder-open",
        name: "Open Registration Event",
        category: "Academic",
        subcategory: "Talk",
        organizer: "Student Club",
        description: "An upcoming event.",
        date: "2099-01-01",
        day: "Thursday",
        startTime: "12:00",
        endTime: "14:00",
        location: "Library",
        requiresRegistration: true,
        totalRegistrations: 0,
        registrationCapacity: 20,
        registrationOpenAt: "2098-12-01T09:00:00+05:30",
        registrationCloseAt: "2098-12-31T23:59:00+05:30"
    };
    const noRegistrationEvent = {
        ...futureEvent,
        id: "reminder-start",
        name: "Five Minute Event",
        requiresRegistration: false,
        registrationOpenAt: null,
        registrationCloseAt: null
    };
    vi.stubGlobal("fetch", vi.fn().mockImplementation(url => Promise.resolve({
        ok: true,
        json: async () => String(url).endsWith("/events") ? [futureEvent, noRegistrationEvent] : []
    })));

    render(<MemoryRouter><Events /></MemoryRouter>);
    const registrationReminderButton = await screen.findByRole("button", { name: "Remind Me When Registration Opens" });
    await act(async () => fireEvent.click(registrationReminderButton));
    const key = "profile-guest-event-reminders";
    await waitFor(() => expect(JSON.parse(localStorage.getItem(key) || "[]")).toHaveLength(1));
    let reminders = JSON.parse(localStorage.getItem(key));
    expect(reminders[0]).toMatchObject({ id: "reminder-open:registration-open", eventId: "reminder-open", triggered: false });

    await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Got it" }));
        fireEvent.click(screen.getByRole("button", { name: "Notify Me" }));
    });
    reminders = JSON.parse(localStorage.getItem(key));
    const startReminder = reminders.find(reminder => reminder.id === "reminder-start:event-start");
    expect(startReminder.dueAt).toBe(Date.parse("2099-01-01T12:00:00+05:30") - 5 * 60 * 1000);
    expect(startReminder.expiresAt).toBe(Date.parse("2099-01-01T12:00:00+05:30"));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Got it" })));
    fireEvent.click(screen.getByRole("button", { name: "Remind Me When Registration Opens" }));
    expect(await screen.findByRole("status")).toHaveTextContent("already saved or has already been sent");
    expect(JSON.parse(localStorage.getItem(key))).toHaveLength(2);
});
