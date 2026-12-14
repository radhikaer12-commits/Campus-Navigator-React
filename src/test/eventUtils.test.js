import { it, expect } from "vitest";
import { getRegistrationStatus } from "../utils/eventUtils";

it("returns full when all seats are taken", () => {
    const event = {
        requiresRegistration: true,
        registrationCapacity: 10,
        totalRegistrations:  10
    };

    expect(getRegistrationStatus(event).status).toBe("full");
});

it("returns full when all seats are taken", () => {
    const event = {
        requiresRegistration: true,
        registrationCapacity: 10,
        totalRegistrations: 10
    };

    const result = getRegistrationStatus(event);

    expect(result.status).toBe("full");
});

it("returns open when seats are available", () => {
    const event = {
        requiresRegistration: true,
        registrationCapacity: 10,
        totalRegistrations: 5,
        registrationOpenAt: "2020-01-01T00:00:00Z",
        registrationCloseAt: "2099-01-01T00:00:00Z"
    };

    const result = getRegistrationStatus(event);

    expect(result.status).toBe("open");
});

it("returns closed when the registration deadline has passed", () => {
    const event = {
        requiresRegistration: true,
        registrationCapacity: 10,
        totalRegistrations: 5,
        registrationOpenAt: "2020-01-01T00:00:00Z",
        registrationCloseAt: "2020-01-05T00:00:00Z"
    };

    const result = getRegistrationStatus(event);

    expect(result.status).toBe("closed");
});