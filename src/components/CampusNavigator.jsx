import { useEffect, useState } from "react";

import Header from "./Header";
import Map from "./Map";
import InfoPanel from "./InfoPanel";
import Modal from "./ui/Modal";
import { CampusLegend } from "./CampusLegend";
import Tutorial from "./Tutorial";
import RecentLocations from "./RecentLocations";
import About from "./About";
import NavigationUI from "./NavigationUI";

import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import HowToUse from "./HowToUse";
import Toast from "./ui/Toast";
import LeftPanel from "./LeftPanel";
import { saveNotification } from "../utils/getNotifications";
import { findShortestRoute } from "../utils/findShortestRoute";
import { getProfileStorageKey } from "../utils/profileStorage";
import { useAuth } from "../Context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

import {
    clearSelectedLocation,
    fetchLocations,
    setSelectedLocation
} from "../redux/locationSlice";

function CampusNavigator() {
    const [menuOpen, setMenuOpen] = useState(false);

    const { User } = useAuth();
    const { visitorsMode } = useAuth();

    const currentLocationKey = getProfileStorageKey("currentLocation", User);
    const recentLocationsKey = getProfileStorageKey("recentLocations", User);

    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { items: locations, loading, error } = useSelector(
        state => state.locations
    );

    useEffect(() => {
        dispatch(fetchLocations());
    }, [dispatch]);

    const selectedLocation = useSelector(
        state => state.location.selectedLocation
    );

    const [search, setSearch] = useState("");
    const [isSearchBar, setSearchBar] = useState(false);

    const [selectedCategory, setSelectedCategory] = useState("");

    // Dark mode
    const [darkMode, setDarkMode] = useState(() => {
        return localStorage.getItem("darkMode") === "true";
    });

    const [tutorialActive, setTutorialActive] = useState(false);

    const [isInfoOpen, setIsInfoOpen] = useState(
        window.innerWidth >= 1024
    );

    const [filtersOpen, setFiltersOpen] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);
    const [modalName, setModalName] = useState("");

    const onRecent = () => {
        setModalName("recent");
        setModalOpen(true);
    };

    const onLegend = () => {
        setModalName("legend");
        setModalOpen(true);
    };

    const onAbout = () => {
        setModalName("about");
        setModalOpen(true);
    };

    const onHowToUse = () => {
        setModalName("howtouse");
        setModalOpen(true);
    };

    const [toastActive, setToastActive] = useState(false);
    const [toastContent, setToastContent] = useState("map-theme");

    // Map theme
    const [mapTheme, setMapTheme] = useState(() => {
        try {
            const saved = JSON.parse(
                localStorage.getItem("map-theme")
            );

            return saved?.theme || "campus";
        } catch {
            return "campus";
        }
    });

    // Apply application-wide theme
    useEffect(() => {
        document.documentElement.setAttribute(
            "data-theme",
            darkMode ? "dark" : "campus"
        );

        localStorage.setItem("darkMode", darkMode);
        window.dispatchEvent(new Event("campus-dark-mode-updated"));
    }, [darkMode]);

    useEffect(() => {
        if (!toastActive) return;

        let message = "";

        switch (toastContent) {
            case "currentlocation":
                message = currentLocation
                    ? `${currentLocation.name} has been set as your current location!`
                    : "Your current location has been updated.";
                break;

            case "tutorial-end":
                message = "You are all set to use Campus Navigator!";
                break;

            case "food-search":
                message = "You are now searching Food.";
                break;

            case "food-search-exit":
                message = "Exited food search.";
                break;

            default:
                if (toastContent === mapTheme) {
                    message = `Map theme changed to ${mapTheme}.`;
                } else if (typeof toastContent === "string") {
                    message = toastContent;
                }
        }

        if (message) {
            saveNotification(message, User);
        }
    }, [toastActive, toastContent]);

    const [recentLocations, setRecentLocations] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem(recentLocationsKey) || "[]"
            );
        } catch {
            return [];
        }
    });

    const [currentLocation, setCurrentLocation] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem(currentLocationKey)
            );
        } catch {
            return null;
        }
    });

    useEffect(() => {
        try {
            setRecentLocations(
                JSON.parse(localStorage.getItem(recentLocationsKey) || "[]")
            );

            setCurrentLocation(
                JSON.parse(localStorage.getItem(currentLocationKey) || "null")
            );
        } catch {
            setRecentLocations([]);
            setCurrentLocation(null);
        }
    }, [currentLocationKey, recentLocationsKey]);

    useEffect(() => {
        if (!currentLocation) return;

        setRecentLocations(prev => {
            const recentLocation = {
                ...currentLocation,
                visitedAt: Date.now()
            };

            const updated = [
                recentLocation,
                ...prev.filter(
                    location => location.id !== currentLocation.id
                )
            ].slice(0, 5);

            localStorage.setItem(
                recentLocationsKey,
                JSON.stringify(updated)
            );

            return updated;
        });
    }, [currentLocation, recentLocationsKey]);

    const [route, setRoute] = useState([]);
    const [walkTime, setWalkTime] = useState(0);

    useEffect(() => {
        setRoute([]);
    }, [currentLocation, selectedLocation]);

    useEffect(() => {
        if (!toastActive) return;

        const timeout = setTimeout(() => {
            setToastActive(false);
        }, 3000);

        return () => clearTimeout(timeout);
    }, [toastActive, toastContent]);

    const handleNavigationUI = () => {
        if (!currentLocation) {
            alert("Please set your Current Location.");
            return;
        }

        if (!selectedLocation) {
            alert("Please select a destination.");
            return;
        }

        if (currentLocation.id === selectedLocation.id) {
            alert(`You are already in ${currentLocation.name}.`);
            return;
        }

        if (
            selectedLocation.category === "hostel" &&
            !User &&
            !visitorsMode
        ) {
            alert(
                "Restricted Access! Identity verification required. Please log-in or sign-in first."
            );

            navigate("/users/");
            return;
        }

        const svg = document.querySelector("#map-container svg");

        const path = findShortestRoute(
            svg,
            currentLocation,
            selectedLocation
        );

        if (!path || path.length === 0) {
            alert("No route found between these locations.");
            return;
        }

        setToastContent(
            `Navigation started to ${selectedLocation.name} from ${currentLocation.name}.`
        );

        setToastActive(true);
        setRoute(path);

        setWalkTime(Math.round((path.weight ?? 0) * 0.1));

        document.querySelector(".navigationUI").classList.add("active");
        document.querySelector("header").style.display = "none";
        document.querySelector("#current-location-container").style.display = "none";

        setIsInfoOpen(false);
        setFiltersOpen(false);
        setMenuOpen(false);
    };

    function handleLocationSelect(location) {
        dispatch(setSelectedLocation(location));
        setRoute([]);
        setIsInfoOpen(true);
    }

    return (
        <div>
            <Header
                search={search}
                setSearch={setSearch}
                setSelectedLocation={handleLocationSelect}
                onTheme={() => setDarkMode(prev => !prev)}
                setIsInfoOpen={setIsInfoOpen}
                darkMode={darkMode}
                menuOpen={menuOpen}
                setMenuOpen={setMenuOpen}
                onAbout={onAbout}
                onLegend={onLegend}
                onRecent={onRecent}
                onHowToUse={onHowToUse}
                setToastContent={setToastContent}
                setToastActive={setToastActive}
                currentLocation={currentLocation}
                setSearchBar={setSearchBar}
                isSearchBar={isSearchBar}
            />

            <div>
                <NavigationUI
                    currentLocation={currentLocation}
                    selectedLocation={selectedLocation}
                    walkTime={walkTime}
                    isInfoOpen={isInfoOpen}
                    setIsInfoOpen={setIsInfoOpen}
                    filtersOpen={filtersOpen}
                    setFiltersOpen={setFiltersOpen}
                    setRoute={setRoute}
                />
            </div>

            <main className="campus-map-layout">
                <LeftPanel
                    User={User}
                    selectedCategory={selectedCategory}
                    setSelectedCategory={setSelectedCategory}
                    filtersOpen={filtersOpen}
                    setFiltersOpen={setFiltersOpen}
                    setMapTheme={setMapTheme}
                    setToastActive={setToastActive}
                    setToastContent={setToastContent}
                    mapTheme={mapTheme}
                />

                <TransformWrapper
                    initialScale={1}
                    minScale={0.5}
                    maxScale={4}
                    wheel={{ step: 0.02 }}
                    limitToBounds={true}
                    centerOnInit={true}
                    panning={{
                        disabled: false,
                        velocityDisabled: false
                    }}
                >
                    <TransformComponent>
                        <Map
                            selectedCategory={selectedCategory}
                            onLocationSelect={handleLocationSelect}
                            route={route}
                            setMenuOpen={setMenuOpen}
                            mapTheme={mapTheme}
                        />
                    </TransformComponent>
                </TransformWrapper>

                <InfoPanel
                    isInfoOpen={isInfoOpen}
                    setIsInfoOpen={setIsInfoOpen}
                    setCurrentLocation={setCurrentLocation}
                    handleNavigationUI={handleNavigationUI}
                    setToastActive={setToastActive}
                    setToastContent={setToastContent}
                    currentLocationKey={currentLocationKey}
                />

                {modalOpen && (
                    <Modal
                        onClose={() => {
                            setModalOpen(false);
                            setModalName(null);
                        }}
                        title={
                            modalName === "recent"
                                ? "Recent Locations"
                                : modalName === "legend"
                                    ? "Campus Legend"
                                    : modalName === "howtouse"
                                        ? "How to Use"
                                        : "About"
                        }
                    >
                        {modalName === "recent" && (
                            <RecentLocations
                                recentLocations={recentLocations}
                                setSelectedLocation={handleLocationSelect}
                                setIsInfoOpen={setIsInfoOpen}
                                setModalOpen={setModalOpen}
                            />
                        )}

                        {modalName === "legend" && (
                            <CampusLegend
                                isOpen={true}
                                onClose={() => {
                                    setModalOpen(false);
                                    setModalName(null);
                                }}
                                setSearch={setSearch}
                                setSelectedLocation={handleLocationSelect}
                            />
                        )}

                        {modalName === "about" && <About />}

                        {modalName === "howtouse" && (
                            <HowToUse
                                setTutorialActive={setTutorialActive}
                                setModalOpen={setModalOpen}
                            />
                        )}
                    </Modal>
                )}

                {toastActive && (
                    <Toast onClose={() => setToastActive(false)}>
                        {toastContent === "currentlocation" &&
                            <>
                                <strong>{currentLocation?.name}</strong> has been set as your current location!
                            </>
                        }

                        {toastContent === "tutorial-end" && (
                            <p>You are all set to use Campus Navigator!</p>
                        )}

                        {toastContent === "food-search" && (
                            <p>You are now searching <strong>Food</strong>.</p>
                        )}

                        {toastContent === "food-search-exit" && (
                            <p> - Exited food search.</p>
                        )}

                        {toastContent === mapTheme && (
                            <p>Map Theme changed to {mapTheme}</p>
                        )}

                        {typeof toastContent === "string" &&
                            ![
                                "currentlocation",
                                "tutorial-end",
                                "food-search",
                                "food-search-exit"
                            ].includes(toastContent) &&
                            toastContent !== mapTheme && (
                                <p>{toastContent}</p>
                            )}
                    </Toast>
                )}

                {tutorialActive && (
                    <Tutorial
                        active={tutorialActive}
                        onClose={() => setTutorialActive(false)}
                        setFiltersOpen={setFiltersOpen}
                        setIsInfoOpen={setIsInfoOpen}
                        setToastContent={setToastContent}
                        setToastActive={setToastActive}
                        setSearchBar={setSearchBar}
                        setSelectedLocation={location => {
                            if (location) {
                                handleLocationSelect(location);
                            } else {
                                dispatch(clearSelectedLocation());
                            }
                        }}
                    />
                )}
            </main>
        </div>
    );
}

export default CampusNavigator;
