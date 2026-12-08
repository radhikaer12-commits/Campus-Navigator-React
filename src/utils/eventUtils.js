
export function getRegistrationStatus(event) {

    if (!event.requiresRegistration) {
        return {
            status: "not-required",
            message: "No registration required"
        };
    }

    const now = new Date();

    const opensAt = new Date(event.registrationOpenAt);
    const closesAt = new Date(event.registrationCloseAt);

    if (now < opensAt) {
        return {
            status: "upcoming",
            message: "Registrations opening soon"
        };
    }

    if (now > closesAt) {
        return {
            status: "closed",
            message: "Uh oh! Registrations have closed."
        };
    }

    if (
        event.registrationCapacity !== null &&
        event.totalRegistrations >= event.registrationCapacity
    ) {
        return {
            status: "full",
            message: "All registration slots are filled."
        };
    }

    return {
        status: "open",
        message: "Registrations are open!"
    };
}
