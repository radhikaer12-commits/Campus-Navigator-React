import { useEffect, useState } from "react";
import { useAuth } from "../Context/AuthContext";
import { apiUrl } from "../utils/api";
import { getCampusDateString, getRegistrationStatus } from "../utils/eventUtils";
import EventCard from "./EventCard";
import "./Events.css";

async function fetchList(path) {
    const response = await fetch(apiUrl(path));
    if (!response.ok) throw new Error("Could not load " + path + ".");
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("Invalid " + path + " data.");
    return data;
}

export default function Events() {
    const { User } = useAuth();
    const email = User?.email?.trim().toLowerCase();
    const [events, setEvents] = useState([]);
    const [registeredIds, setRegisteredIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [filter, setFilter] = useState("all");

    useEffect(() => {
        let cancelled = false;

        async function loadEvents() {
            try {
                const allEvents = await fetchList("events");
                const registrations = email ? await fetchList("registrations").catch(() => []) : [];
                if (cancelled) return;

                const mine = registrations.filter(item =>
                    !item.withdrawnAt && item.studentEmail?.trim().toLowerCase() === email
                );
                setRegisteredIds(mine.map(item => String(item.eventId)));
                allEvents.sort((a, b) => String(a.date).localeCompare(String(b.date)));
                setEvents(allEvents);
                setError("");
            } catch (err) {
                if (!cancelled) setError(err.message);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        loadEvents();
        return () => { cancelled = true; };
    }, [email, retryCount]);

    function retry() {
        setLoading(true);
        setRetryCount(retryCount + 1);
    }

    if (loading) {
        return <div className="events-loading">Loading campus events...</div>;
    }

    if (error) {
        return (
            <div className="events-error">
                <h2>Unable to load events</h2>
                <p>{error}</p>
                <button onClick={retry}>Try Again</button>
            </div>
        );
    }

    // Only show events happening today or later, in campus time.
    const today = getCampusDateString();
    const upcoming = events.filter(event => event.date >= today);
    const categories = ["All"];
    for (const event of upcoming) {
        if (event.category && !categories.includes(event.category)) {
            categories.push(event.category);
        }
    }

    const query = search.trim().toLowerCase();
    const results = upcoming.filter(event => {
        if (category !== "All" && event.category !== category) return false;
        if (filter !== "all" && getRegistrationStatus(event).status !== filter) return false;

        const text = [event.name, event.description, event.organizer, event.location].join(" ");
        return text.toLowerCase().includes(query);
    });

    return (
        <main className="events-page">
            <header className="events-header">
                <div>
                    <span className="events-eyebrow">Campus Life</span>
                    <h1>Events &amp; Activities</h1>
                    <p>Discover what's happening around your campus. Find events, meet people and make memories.</p>
                </div>
            </header>

            <section className="events-controls">
                <div className="events-search">
                    <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                    <input
                        type="search"
                        aria-label="Search events, organizers, locations"
                        placeholder="Search events, organizers, locations..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <div className="events-filter-row">
                    <i className="fa-solid fa-sliders" aria-hidden="true"></i>
                    <select aria-label="Filter by registration" value={filter} onChange={e => setFilter(e.target.value)}>
                        <option value="all">All Events</option>
                        <option value="open">Open Events</option>
                        <option value="closed">Closed Events</option>
                        <option value="not-required">No Registration</option>
                    </select>
                </div>

                <div className="event-categories" role="group" aria-label="Event categories">
                    {categories.map(name => (
                        <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>
                            {name}
                        </button>
                    ))}
                </div>
            </section>

            <div className="events-list-heading">
                <h2>Explore Events</h2>
                <span aria-live="polite">{results.length} {results.length === 1 ? "event" : "events"} found</span>
            </div>

            {results.length === 0 && (
                <div className="no-events">
                    <h3>No events found</h3>
                    <p>Try changing your search or filters.</p>
                </div>
            )}

            <section className="events-grid">
                {results.map(event => (
                    <EventCard
                        key={event.id}
                        event={event}
                        registered={registeredIds.includes(String(event.id))}
                    />
                ))}
            </section>
        </main>
    );
}
