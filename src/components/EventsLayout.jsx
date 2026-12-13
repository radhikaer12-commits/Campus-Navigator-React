import { NavLink, Outlet } from "react-router-dom";
import "./Events.css";

export default function EventsLayout() {
    return (
        <div className="events-route-shell">
            <nav className="events-tabs" aria-label="Events sections">
                <NavLink to="/events/exploreevents">
                    <i className="fa-solid fa-compass" aria-hidden="true"></i>
                    Explore Events
                </NavLink>
                <NavLink to="/events/my-registrations">
                    <i className="fa-solid fa-ticket" aria-hidden="true"></i>
                    Your Registered Events
                </NavLink>
            </nav>
            <Outlet />
        </div>
    );
}
