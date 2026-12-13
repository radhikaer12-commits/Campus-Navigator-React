import { NavLink, Outlet } from "react-router-dom";
import "./Events.css";

export default function EventsLayout() {
    return (
        <div className="events-route-shell">
            <nav className="events-tabs" aria-label="Events sections">
                <NavLink to="/events/exploreevents">Explore Events</NavLink>
                <NavLink to="/events/my-registrations">Your Registered Events</NavLink>
            </nav>
            <Outlet />
        </div>
    );
}
