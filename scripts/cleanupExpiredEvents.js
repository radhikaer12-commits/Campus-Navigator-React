import process from "node:process";

const apiBaseUrl = (process.env.API_BASE_URL || process.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

if (!apiBaseUrl) {
    throw new Error("Set API_BASE_URL to the base URL of the Railway JSON Server service.");
}

function indiaDateString(now = new Date()) {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(now);
    const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
}

async function run() {
    const response = await fetch(`${apiBaseUrl}/events`);
    if (!response.ok) throw new Error(`Could not load events (HTTP ${response.status}).`);
    const events = await response.json();
    if (!Array.isArray(events)) throw new Error("The events endpoint did not return an array.");

    const today = indiaDateString();
    const expired = events.filter(event => typeof event.date === "string"
        && /^\d{4}-\d{2}-\d{2}$/.test(event.date)
        && event.date < today);

    for (const event of expired) {
        if (event.id === undefined || event.id === null) {
            console.warn("Skipped an expired event without an ID.");
            continue;
        }
        const deletion = await fetch(`${apiBaseUrl}/events/${encodeURIComponent(event.id)}`, { method: "DELETE" });
        if (!deletion.ok) throw new Error(`Could not delete expired event ${event.id} (HTTP ${deletion.status}).`);
        console.log(`Removed expired event ${event.id}: ${event.name || "(unnamed)"}`);
    }
    console.log(`Expired-event cleanup completed. ${expired.length} event(s) removed; registrations were not changed.`);
}

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
