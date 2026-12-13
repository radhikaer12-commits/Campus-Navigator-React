import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

vi.mock("../Context/AuthContext", () => ({
    useAuth: () => ({ User: { id: "student-1", email: "student@example.edu" } })
}));

import EventRegistration from "../components/EventRegistration";

const event = {
    id: "event-1", name: "Coding Night", date: "2099-01-01", day: "Thursday",
    startTime: "12:00", endTime: "14:00", location: "Library", requiresRegistration: true,
    registrationOpenAt: "2020-01-01T00:00:00Z", registrationCloseAt: "2099-01-01T23:59:00Z",
    totalRegistrations: 2, registrationCapacity: 3
};

function response(data, ok = true) {
    return { ok, json: async () => data };
}

function renderRegistration() {
    return render(
        <MemoryRouter initialEntries={[{ pathname: "/events/registeringuser", state: { event } }]}>
            <Routes>
                <Route path="/events/registeringuser" element={<EventRegistration />} />
                <Route path="/events/my-registrations" element={<p>My registrations route</p>} />
            </Routes>
        </MemoryRouter>
    );
}

afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    sessionStorage.clear();
});

it("prefills a read-only email and saves one registration with a View notification", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url, options = {}) => {
        if (String(url).endsWith("/events/event-1") && options.method === "PATCH") return response({ ...event, totalRegistrations: 3 });
        if (String(url).endsWith("/events/event-1")) return response(event);
        if (String(url).includes("/registrations?eventId=")) return response([]);
        if (String(url).endsWith("/registrations") && options.method === "POST") return response({ id: "registration-1", ...JSON.parse(options.body) });
        return response({});
    }));

    renderRegistration();
    const email = screen.getByLabelText("Email");
    expect(email).toHaveValue("student@example.edu");
    expect(email).toHaveAttribute("readonly");
    fireEvent.change(screen.getByLabelText("Registration Name"), { target: { value: "Student One" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirm Registration" }));

    expect(await screen.findByText("My registrations route")).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem("profile-user-student-1-campus-notifications"))[0];
    expect(saved.message).toContain("You just confirmed your registration for Coding Night at");
    expect(saved.action).toEqual({ label: "View", to: "/events/my-registrations" });
});

it("blocks blank names, duplicates, and full events", async () => {
    const fetchMock = vi.fn(async (url, options = {}) => {
        if (String(url).endsWith("/events/event-1") && options.method === "PATCH") return response(event);
        if (String(url).endsWith("/events/event-1")) return response(event);
        if (String(url).includes("/registrations?eventId=")) return response([
            { id: "old", eventId: event.id, studentEmail: "STUDENT@example.edu" }
        ]);
        return response({});
    });
    vi.stubGlobal("fetch", fetchMock);
    renderRegistration();
    fireEvent.submit(screen.getByRole("button", { name: "Confirm Registration" }).closest("form"));
    expect(await screen.findByText("Enter your registration name.")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Registration Name"), { target: { value: "Student One" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirm Registration" }));
    expect(await screen.findByText("You have already registered for this event.")).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([, options]) => options?.method === "POST")).toBe(false);

    cleanup();
    vi.stubGlobal("fetch", vi.fn(async url => String(url).endsWith("/events/event-1")
        ? response({ ...event, totalRegistrations: 3 })
        : response([])));
    renderRegistration();
    fireEvent.change(screen.getByLabelText("Registration Name"), { target: { value: "Student One" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirm Registration" }));
    expect(await screen.findByText("Registrations Full")).toBeInTheDocument();
});
