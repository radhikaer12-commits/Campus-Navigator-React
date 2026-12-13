import { afterEach, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("../Context/AuthContext", () => ({ useAuth: () => ({ User: null }) }));
import App from "../App";

afterEach(() => vi.unstubAllGlobals());

it("opens the nested calendar route directly", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => [] })));
    render(<MemoryRouter initialEntries={["/events/calendar"]}><App /></MemoryRouter>);
    expect(await screen.findByRole("heading", { name: "Events Calendar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to Events" })).toHaveAttribute("href", "/events");
});
