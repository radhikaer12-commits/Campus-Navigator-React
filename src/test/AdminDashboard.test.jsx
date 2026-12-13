import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthProvider } from "../Context/AuthContext";
import { BrowserRouter } from "react-router-dom";
import Admin from "../components/Admin";

test("the admin dashboard shows its heading and user total", () => {
    render(
        <BrowserRouter>
            <AuthProvider>
                <Admin />
            </AuthProvider>
        </BrowserRouter>
    );

    expect(screen.getByRole("heading", { name: "Welcome Admin - Dashboard" }))
        .toBeInTheDocument();
    expect(screen.getByText("Total Users:")).toBeVisible();
});
