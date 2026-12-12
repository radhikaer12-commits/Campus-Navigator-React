import { useState } from "react";
import SearchBar from "./SearchBar";
import SearchFilters from "./SearchFilters";
import MapThemePalette from "./MapThemePalette";
import Filters from "./Filters";
import MyLocation from "./MyLocation";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";
import Events from "./Events";

function Header({
    search, setSearch, setSelectedLocation, onTheme, setIsInfoOpen, darkMode, onHowToUse,
    setMenuOpen, onRecent, onAbout, onLegend, setToastContent, setToastActive, currentLocation,
    setSearchBar, isSearchBar
}) {
    const { User, setUser } = useAuth();
    const [isFood, setOnFood] = useState(false);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const { visitorsMode, setVisitorsMode } = useAuth();
    const navigate = useNavigate();
    function handleHowToUse() {
        setMobileNavOpen(false);
        setMenuOpen(false);
        onHowToUse();
    }
    function handleMobileNavAction(action) {
        return () => {
            setMobileNavOpen(false);
            action();
        };
    }
    if (document.querySelector(".navigationUI")?.classList.contains("active")) {
        document.querySelector('#search-wrapper')?.classList.add('hidden');
    };
    return (
        <header>
            <nav>
                <div id="nav-title">
                    <button id="logo">Explore <span>U.</span></button>

                </div>
                <button
                    id="mobile-nav-toggle"
                    type="button"
                    aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
                    aria-expanded={mobileNavOpen}
                    onClick={() => setMobileNavOpen(open => !open)}
                >
                    <i className={mobileNavOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars"}></i>
                </button>
                <div id="search-nav-group" className={isSearchBar ? 'search-open' : 'search-closed'}>
                    <div id='search-wrapper' className={isSearchBar ? 'search-open' : 'search-closed'}>
                        <SearchBar
                            search={search}
                            setSearch={setSearch}
                            setSelectedLocation={setSelectedLocation}
                            setIsInfoOpen={setIsInfoOpen}
                            isFood={isFood}
                            setOnFood={setOnFood}
                            setToastActive={setToastActive}
                            setToastContent={setToastContent}
                            isSearchBar={isSearchBar}
                            setSearchBar={setSearchBar}
                        />
                    </div>
                    <div id="campus-nav-links" className={`${isSearchBar ? 'searching' : ''} ${mobileNavOpen ? 'mobile-open' : ''}`}>
                        <button onClick={handleMobileNavAction(() => navigate('/'))}>Home</button>
                        <button onClick={handleHowToUse}>How to Use</button>
                        <button id="recent-locations-btn" onClick={handleMobileNavAction(onRecent)}>Recent Locations</button>
                        <button onClick={handleMobileNavAction(onLegend)}>Campus Legend</button>
                        <button onClick={handleMobileNavAction(onTheme)}>{darkMode ? 'Light Mode' : 'Dark Mode'}</button>
                        <button onClick={handleMobileNavAction(onAbout)}>About</button>
                        {User?.role !== "admin" && (
                            <button onClick={handleMobileNavAction(() => navigate('/feedback-form'))}>
                                Feedback
                            </button>
                        )}
                        <button onClick={() => {
                            navigate('/events')
                        }}>Events</button>
                    </div>
                </div>
                {visitorsMode ? (
                    <>
                        <button id="visitors-mode-btn"
                            onClick={() => {
                                alert("You are currently accessing the campus through Visitor's Mode")
                            }}><i className="fa-solid fa-user-check"></i></button>
                        <span></span>
                    </>
                ) : (
                    <button id="profile-btn"
                        onClick={() => {
                            if (!User) {
                                navigate("/users/")
                            } else {
                                navigate(`/users/${User.id}`)
                            }
                        }}><i className="fa-solid fa-circle-user"></i></button>
                )

                }
                {User?.role === 'admin' && (
                    <button
                        id="admin-dashboard-btn"
                        onClick={() => navigate('/admin/userfeedback')}
                    >
                        <i className="fa-solid fa-chart-line"></i> Admin Dashboard
                    </button>
                )}
                <MyLocation currentLocation={currentLocation} setSelectedLocation={setSelectedLocation}
                    setIsInfoOpen={setIsInfoOpen} />
            </nav>
        </header>
    );
}
export default Header;
