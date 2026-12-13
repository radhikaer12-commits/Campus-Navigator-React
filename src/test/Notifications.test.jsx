import { expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Notifications from "../components/Notifications";

test("a user can see and clear their notifications", async () => {
    const user = { id: "basic-test-user", role: "student" };
    const storageKey = "profile-student-basic-test-user-campus-notifications";
    localStorage.setItem(
        storageKey,
        JSON.stringify([
            {
                id: "notification-1",
                message: "Library has been set as your current location!",
                dateTime: "9 Dec 2026, 10:00 am",
                read: false
            }
        ])
    );

    render(<Notifications User={user} />);

    expect(screen.getByText("Library has been set as your current location!"))
        .toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Clear all notifications" }));

    expect(screen.queryByText("Library has been set as your current location!"))
        .not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear all notifications" }))
        .toBeDisabled();
    
});
