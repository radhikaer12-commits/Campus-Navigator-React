import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthProvider } from "../Context/AuthContext";
import { BrowserRouter } from "react-router-dom";
import Profile from "../components/Profile";

test("a user can switch from login to signup", async () => {

    render(
        <BrowserRouter>
            <AuthProvider>
                <Profile />
            </AuthProvider>
        </BrowserRouter>
    );

    expect(screen.getByRole("heading", { name: "Welcome Back!" }))
        .toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your valid email"))
        .toHaveValue("");

    await userEvent.click(screen.getByRole("button", { name: "Sign - In Now!" }));

    expect(screen.getByRole("heading", { name: "Welcome to Explore U." }))
        .toBeVisible();
    expect(screen.getByPlaceholderText("Enter your valid University ID"))
        .toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Welcome Back!" }))
        .not.toBeInTheDocument();
});
