import { afterEach, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("../Context/AuthContext", () => ({ useAuth: () => ({ User: null }) }));
import EventRegistration from "../components/EventRegistration";

afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
});

it("asks a logged-out visitor to use the existing login page", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<MemoryRouter initialEntries={[{ pathname: "/events/registeringuser", state: { event: { id: "event-1", name: "Coding Night" } } }]}><EventRegistration /></MemoryRouter>);
    expect(screen.getByText("Log in to register")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to Login" })).toHaveAttribute("href", "/users/");
    expect(fetchMock).not.toHaveBeenCalled();
});
