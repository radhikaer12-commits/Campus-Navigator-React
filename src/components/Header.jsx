
import { useState } from "react";
import { Link } from "react-router-dom";
import SearchBar from "./SearchBar";
import MyLocation from "./MyLocation";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

function Header({
    search,
    setSearch,
    setSelectedLocation,
    onTheme,
    setIsInfoOpen,
    darkMode,
    onHowToUse,
    onRecent,
    onAbout,
    onLegend,
    setToastContent,
    setToastActive,
    currentLocation,
    setSearchBar,
    isSearchBar
}) {
    const { User, setUser } = useAuth();
    const [isFood, setOnFood] = useState(false);
<<<<<<< HEAD:campus-navigator-react/src/components/Header.jsx

    if (
        document.querySelector(".navigationUI")
            ?.classList.contains("active")
    ) {
        document.querySelector("#search-wrapper")
            ?.classList.add("hidden");
=======
    const {visitorsMode, setVisitorsMode} = useAuth();
    const navigate = useNavigate();
    function toggleMenu() {
        setMenuOpen(!menuOpen);
>>>>>>> 72ad14a5fdc1094d4d365734c50f45f2de3b3ec6:src/components/Header.jsx
    }

    return (
            <header className="main-header">
            {/* LEFT: Logo */}
            <div className="header-logo">
                <Link to="/" id="logo">
                    Explore <span>U.</span>
                </Link>
            </div>

<<<<<<< HEAD:campus-navigator-react/src/components/Header.jsx
            {/* AFTER LOGO: Search */}
            <div className="header-search">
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

            {/* CENTRE: Navigation */}
            <nav className="navbar-links">
                <Link to="/" className="navbar-link">Home</Link>

                <button
                    id="recent-locations-btn"
                    className="navbar-link"
                    onClick={onRecent}
                >
                    Recent Locations
                </button>

                <button className="navbar-link" onClick={onLegend}>
                    Campus Legend
                </button>

                <button className="navbar-link" onClick={onHowToUse}>
                    How to Use
                </button>

                <button className="navbar-link" onClick={onAbout}>
                    About
                </button>

                <button className="navbar-link" onClick={onTheme}>
                    {darkMode ? "Light Mode" : "Dark Mode"}
                </button>
=======
                </div>
                <div id='search-wrapper'>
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
                {visitorsMode ? (
                    <>
                    <button id="visitors-mode-btn" 
                    onClick={()=>{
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
                                navigate("/users/profile")
                            }
                        }}><i class="fa-solid fa-circle-user"></i></button>
                )

                }
                <MyLocation currentLocation={currentLocation} setSelectedLocation={setSelectedLocation}
                    setIsInfoOpen={setIsInfoOpen} />

                <button id="menu-btn" aria-label="Open menu" aria-expanded={menuOpen}
                    onClick={toggleMenu}
                > <i className={menuOpen
                    ? "fa-solid fa-xmark"
                    : "fa-solid fa-bars"
                }></i></button>

>>>>>>> 72ad14a5fdc1094d4d365734c50f45f2de3b3ec6:src/components/Header.jsx
            </nav>

            {/* RIGHT: Current Location */}
            <div className="header-location">
                <MyLocation
                    currentLocation={currentLocation}
                    setSelectedLocation={setSelectedLocation}
                    setIsInfoOpen={setIsInfoOpen}
                />
            </div>
    </header>
    );
}

export default Header;
