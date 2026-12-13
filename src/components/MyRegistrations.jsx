import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import { apiUrl } from "../utils/api";
import "./Events.css";

const EVENTS_API = apiUrl("events");
const REGISTRATIONS_API = apiUrl("registrations");

function formatDate(date) {
    if (!date) return "—";
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

function formatRegisteredAt(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
}

async function checkResponse(response, message) {
    if (!response.ok) throw new Error(message);
    return response.json();
}

async function loadRegistrations(email, setRegistrations, setEvents, setLoading, setError) {
    if (!email) return;
    try {
        const [registrationResponse, eventResponse] = await Promise.all([
            fetch(REGISTRATIONS_API),
            fetch(EVENTS_API)
        ]);
        const [allRegistrations, allEvents] = await Promise.all([
            checkResponse(registrationResponse, "Could not load your registrations."),
            checkResponse(eventResponse, "Could not load event details.")
        ]);
        setRegistrations(allRegistrations.filter(item =>
            !item.withdrawnAt && String(item.studentEmail || "").trim().toLowerCase() === email.trim().toLowerCase()
        ));
        setEvents(Object.fromEntries(allEvents.map(event => [String(event.id), event])));
    } catch (err) {
        setError(err.message || "Could not load your registrations.");
    } finally {
        setLoading(false);
    }
}

export default function MyRegistrations() {
    const { User } = useAuth();
    const [registrations, setRegistrations] = useState([]);
    const [events, setEvents] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [withdrawing, setWithdrawing] = useState(null);

    const email = User?.email;
    const refresh = async () => {
        setLoading(true);
        setError("");
        await loadRegistrations(email, setRegistrations, setEvents, setLoading, setError);
    };

    useEffect(() => {
        loadRegistrations(email, setRegistrations, setEvents, setLoading, setError);
    }, [email]);

    const withdraw = async registration => {
        if (withdrawing || !window.confirm(`Withdraw your registration for ${registration.eventName}?`)) return;
        setWithdrawing(registration.id);
        setError("");
        const event = events[String(registration.eventId)];
        let oldCount;
        let countChanged = false;
        try {
            if (event) {
                oldCount = Math.max(0, Number(event.totalRegistrations) || 0);
                const count = Math.max(0, oldCount - 1);
                await checkResponse(await fetch(`${EVENTS_API}/${encodeURIComponent(event.id)}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ totalRegistrations: count })
                }), "Could not update the event registration count.");
                countChanged = true;
            }

            await checkResponse(await fetch(`${REGISTRATIONS_API}/${encodeURIComponent(registration.id)}`, {
                method: "DELETE"
            }), "Could not withdraw your registration.");
            setRegistrations(previous => previous.filter(item => String(item.id) !== String(registration.id)));
            if (event) setEvents(previous => ({
                ...previous,
                [String(event.id)]: { ...event, totalRegistrations: Math.max(0, oldCount - 1) }
            }));
        } catch (err) {
            setError(err.message || "Could not withdraw your registration.");
            if (countChanged) {
                try {
                    await fetch(`${EVENTS_API}/${encodeURIComponent(event.id)}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ totalRegistrations: oldCount })
                    });
                } catch {
                    setError(`${err.message} The event count could not be restored; please refresh and check it.`);
                }
            }
        } finally {
            setWithdrawing(null);
        }
    };

    if (!User) return (
        <main className="events-page">
            <header className="events-header"><div><span className="events-eyebrow">EVENTS</span><h1>Your Registered Events</h1></div></header>
            <p>Please log in to view your registrations.</p><Link to="/users/">Go to Login</Link>
        </main>
    );

    return (
        <main className="events-page">
            <header className="events-header">
                <div><span className="events-eyebrow">EVENTS</span><h1>Your Registered Events</h1>
                    <p>Manage the events you have signed up for.</p></div>
                <div className="events-header-icon"><i className="fa-solid fa-ticket"></i></div>
            </header>
            <p><Link to="/events">← Browse Events</Link></p>
            {error && <p className="registration-message" role="alert">{error}<button type="button" onClick={refresh}>Try again</button></p>}
            {loading ? <div className="events-loading"><p>Loading your registrations...</p></div> : registrations.length === 0 ? (
                <section className="events-empty-state"><h2>No registrations yet</h2><p>Events you register for will appear here.</p><Link to="/events">Explore Events</Link></section>
            ) : (
                <section className="registrations-list" aria-label="Your registrations">
                    {registrations.map(registration => {
                        const event = events[String(registration.eventId)];
                        return (
                            <article className="event-card registration-card" key={registration.id}>
                                <h2>{registration.eventName || event?.name || "Campus event"}</h2>
                                <div className="event-details">
                                    <p><strong>Event date:</strong> {formatDate(event?.date)}</p>
                                    <p><strong>Event time:</strong> {event?.startTime ? `${event.startTime}${event.endTime ? `–${event.endTime}` : ""}` : "—"}</p>
                                    <p><strong>Venue:</strong> {event?.location || "—"}</p>
                                    <p><strong>Student:</strong> {registration.studentName}</p>
                                    <p><strong>Email:</strong> {registration.studentEmail}</p>
                                    <p><strong>Registered:</strong> {formatRegisteredAt(registration.registeredAt)}</p>
                                </div>
                                <button className="withdraw-btn" type="button" disabled={withdrawing !== null}
                                    onClick={() => withdraw(registration)}>
                                    {withdrawing === registration.id ? "Withdrawing..." : "Withdraw Registration"}
                                </button>
                            </article>
                        );
                    })}
                </section>
            )}
        </main>
    );
}
