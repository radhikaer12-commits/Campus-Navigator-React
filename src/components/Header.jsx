import { useState } from "react";
import MobileMenu from "./MobileMenu";
import SearchBar from "./SearchBar";
import SearchFilters from "./SearchFilters";
import MapThemePalette from "./MapThemePalette";
import Filters from "./Filters";
import MyLocation from "./MyLocation";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

function Header({
    search, setSearch, setSelectedLocation, onTheme, setIsInfoOpen, darkMode, onHowToUse,
    menuOpen, setMenuOpen, onRecent, onAbout, onLegend, setToastContent, setToastActive, currentLocation,
    setSearchBar, isSearchBar
}) {
    const { User, setUser } = useAuth();
    const [isFood, setOnFood] = useState(false);
    const {visitorsMode, setVisitorsMode} = useAuth();
    const navigate = useNavigate();
    function toggleMenu() {
        setMenuOpen(!menuOpen);
    }
    function handleHowToUse() {
        setMenuOpen(false);
        onHowToUse();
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

            </nav>
            <MobileMenu menuOpen={menuOpen}
                onTheme={onTheme}
                darkMode={darkMode}
                onHowToUse={handleHowToUse}
                onAbout={onAbout}
                onLegend={onLegend}
                onRecent={onRecent}

            />
        </header>
    );
}
export default Header;