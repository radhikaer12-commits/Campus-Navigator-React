import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("../Context/AuthContext", () => ({
    useAuth: () => ({ User: { id: "student-1", email: "student@example.edu" } })
}));

import MyRegistrations from "../components/MyRegistrations";

const registration = {
    id: "registration-1", eventId: "event-1", eventName: "Coding Night",
    studentName: "Student One", studentEmail: "student@example.edu",
    registeredAt: "2026-12-12T12:00:00.000Z"
};
const event = { id: "event-1", name: "Coding Night", date: "2027-01-01", startTime: "12:00", endTime: "14:00", location: "Library", totalRegistrations: 1 };
const response = (data, ok = true) => ({ ok, json: async () => data });

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

it("lists only the signed-in user's registrations and withdraws after confirmation", async () => {
    const fetchMock = vi.fn(async (url, options = {}) => {
        if (String(url).endsWith("/registrations/registration-1") && options.method === "DELETE") return response({});
        if (String(url).endsWith("/events/event-1") && options.method === "PATCH") {
            expect(JSON.parse(options.body).totalRegistrations).toBe(0);
            return response({ ...event, totalRegistrations: 0 });
        }
        if (String(url).endsWith("/registrations")) return response([registration, { ...registration, id: "other", studentEmail: "someone@example.edu" }]);
        return response([event]);
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("confirm", vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true));
    render(<MemoryRouter><MyRegistrations /></MemoryRouter>);

    expect(await screen.findByText("Coding Night")).toBeInTheDocument();
    expect(screen.getByText("Student One")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Withdraw Registration" }));
    expect(fetchMock.mock.calls.some(([, options]) => options?.method === "DELETE")).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Withdraw Registration" }));
    expect(await screen.findByText("No registrations yet")).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([, options]) => options?.method === "DELETE")).toBe(true);
});
