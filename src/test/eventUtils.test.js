import { expect, it } from "vitest";
import { getCampusDateString, getRegistrationStatus, isRegistrationClosingSoon } from "../utils/eventUtils";

const baseEvent = {
    requiresRegistration: true,
    registrationOpenAt: "2020-01-01T00:00:00Z",
    registrationCloseAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    totalRegistrations: 2,
    registrationCapacity: 3
};

it("shows a closing-soon tag only for open, not-full events closing within three days", () => {
    expect(isRegistrationClosingSoon(baseEvent)).toBe(true);
    expect(isRegistrationClosingSoon({ ...baseEvent, totalRegistrations: 3 })).toBe(false);
    expect(isRegistrationClosingSoon({ ...baseEvent, registrationCloseAt: "2020-01-01T00:00:00Z" })).toBe(false);
    expect(isRegistrationClosingSoon({ ...baseEvent, registrationCloseAt: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString() })).toBe(false);
});

it("closes registration at capacity and uses the India campus date", () => {
    expect(getRegistrationStatus({ ...baseEvent, totalRegistrations: 3 }).status).toBe("full");
    expect(getCampusDateString()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});
