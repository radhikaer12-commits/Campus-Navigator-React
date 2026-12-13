import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { saveNotification } from "../utils/getNotifications";
import { apiUrl } from "../utils/api";
import { getRegistrationStatus } from "../utils/eventUtils";
import "./Events.css";

const EVENTS_API = apiUrl("events");
const REGISTRATIONS_API = apiUrl("registrations");

function formatDate(date) {
    if (!date) return "Date unavailable";
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

function normalizeEmail(value) {
    return value.trim().toLowerCase();
}

async function readJson(response, message) {
    if (!response.ok) throw new Error(message);
    return response.json();
}

export default function EventRegistration() {
    const { User } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const queryEventId = searchParams.get("eventId");
    const [event, setEvent] = useState(location.state?.event || null);
    const [name, setName] = useState("");
    const eventId = location.state?.event?.id || queryEventId || sessionStorage.getItem("pendingEventRegistration");
    const [loading, setLoading] = useState(() => !location.state?.event && Boolean(eventId));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!eventId || location.state?.event) return;

        let cancelled = false;
        fetch(`${EVENTS_API}/${encodeURIComponent(eventId)}`)
            .then(response => readJson(response, "Could not load this event."))
            .then(data => { if (!cancelled) setEvent(data); })
            .catch(err => { if (!cancelled) setError(err.message); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [eventId, location.state]);

    const handleSubmit = async submitEvent => {
        submitEvent.preventDefault();
        setError("");
        const email = normalizeEmail(User?.email || "");
        if (!User || !email) {
            setError("Please log in with an account that has an email address.");
            return;
        }
        if (!name.trim()) {
            setError("Enter your registration name.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Your account email is not a valid email address.");
            return;
        }

        setSaving(true);
        let countUpdated = false;
        let previousCount = 0;
        let currentEvent = event;
        try {
            currentEvent = await readJson(
                await fetch(`${EVENTS_API}/${encodeURIComponent(event.id)}`),
                "Could not verify the event."
            );
            const status = getRegistrationStatus(currentEvent);
            if (status.status !== "open") throw new Error(status.message);

            const existing = await readJson(
                await fetch(`${REGISTRATIONS_API}?eventId=${encodeURIComponent(currentEvent.id)}`),
                "Could not verify whether you already registered."
            );
            if (!Array.isArray(existing)) throw new Error("Could not verify existing registrations.");
            if (existing.some(item => !item.withdrawnAt && normalizeEmail(item.studentEmail || "") === email)) {
                throw new Error("You have already registered for this event.");
            }

            previousCount = Math.max(0, Number(currentEvent.totalRegistrations) || 0);
            const rawCapacity = currentEvent.maxRegistrations ?? currentEvent.registrationCapacity;
            const capacity = rawCapacity === null || rawCapacity === undefined || rawCapacity === ""
                ? Infinity
                : Number(rawCapacity);
            const updatedCount = previousCount + 1;
            if (Number.isFinite(capacity) && updatedCount > capacity) {
                throw new Error("Registrations Full");
            }

            await readJson(await fetch(`${EVENTS_API}/${encodeURIComponent(currentEvent.id)}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ totalRegistrations: updatedCount })
            }), "Could not update the event capacity.");
            countUpdated = true;

            const registeredAt = new Date().toISOString();
            const saved = await readJson(await fetch(REGISTRATIONS_API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    eventId: currentEvent.id,
                    eventName: currentEvent.name,
                    studentName: name.trim(),
                    studentEmail: email,
                    registeredAt
                })
            }), "Registration failed.");

            countUpdated = false;
            const time = new Date(registeredAt).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short"
            });
            saveNotification(
                `You just confirmed your registration for ${currentEvent.name} at ${time}.`,
                User,
                { label: "View", to: "/events/my-registrations" }
            );
            sessionStorage.removeItem("pendingEventRegistration");
            navigate("/events/my-registrations", { state: { newlyRegistered: saved.id } });
        } catch (err) {
            setError(err.message || "Registration failed. Please try again.");
            if (countUpdated) {
                try {
                    await fetch(`${EVENTS_API}/${encodeURIComponent(currentEvent.id)}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ totalRegistrations: previousCount })
                    });
                } catch {
                    setError(`${err.message} The event count could not be rolled back; please refresh and check it.`);
                }
            }
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <main className="events-page events-loading"><p>Loading event...</p></main>;

    return (
        <main className="events-page">
            <header className="events-header">
                <div><span className="events-eyebrow">EVENT REGISTRATION</span><h1>{event?.name || "Register for an event"}</h1>
                    {event && <p>{event.day}, {formatDate(event.date)} · {event.startTime} · {event.location}</p>}
                </div>
            </header>
            {!User ? (
                <section className="registration-modal registration-page-card">
                    <h2>Log in to register</h2>
                    <p>Your selected event will be saved while you log in.</p>
                    <Link className="register-btn" to="/users/">Go to Login</Link>
                </section>
            ) : event ? (
                <section className="registration-modal registration-page-card">
                    <p><strong>{event.name}</strong></p>
                    <p>{formatDate(event.date)} · {event.startTime}–{event.endTime} · {event.location}</p>
                    <form onSubmit={handleSubmit}>
                        <label>Registration Name<input value={name} onChange={e => setName(e.target.value)} autoComplete="name" required /></label>
                        <label>Email<input type="email" value={User.email || ""} readOnly aria-readonly="true" /></label>
                        {error && <p className="registration-message" role="alert">{error}</p>}
                        <button type="submit" disabled={saving}>{saving ? "Registering..." : "Confirm Registration"}</button>
                    </form>
                </section>
            ) : (
                <section className="registration-modal registration-page-card">
                    <p role="alert">{error || "Select an event from the Events page to register."}</p>
                    <Link to="/events">Return to Events</Link>
                </section>
            )}
            <p><Link to="/events">Back to Events</Link></p>
        </main>
    );
}
