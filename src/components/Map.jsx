
import { useEffect, useRef, useState } from "react";

import { useDispatch, useSelector } from "react-redux";
import { setSelectedLocation } from "../redux/locationSlice";

function Map({
    selectedCategory = "all",
    setMenuOpen = () => {},
    route = []
}) {

    const dispatch = useDispatch();

    // Get selected location from Redux
    const selectedLocation = useSelector(
        state => state.location.selectedLocation
    );

    // Get all locations fetched from JSON Server
    const locations = useSelector(
        state => state.location.items
    );

    const mapRef = useRef(null);

    const [tooltip, setTooltip] = useState({});
    const [mapLoaded, setMapLoaded] = useState(false);


    // Load SVG map
    useEffect(() => {

        let cancelled = false;

        async function loadMap() {

            try {

                const response = await fetch("/campusMap.svg");

                if (!response.ok) {
                    throw new Error(
                        `Failed to load SVG: ${response.status}`
                    );
                }

                const svg = await response.text();

                if (cancelled || !mapRef.current) {
                    return;
                }

                mapRef.current.innerHTML = svg;

                const svgElement = mapRef.current.querySelector("svg");

                if (!svgElement) {
                    throw new Error("SVG element not found.");
                }

                setMapLoaded(true);

            } catch (error) {

                console.error("Failed to load campus map:", error);

            }
        }

        loadMap();

        return () => {
            cancelled = true;
        };

    }, []);


    // Handle building clicks
    useEffect(() => {

        if (!mapLoaded || !mapRef.current) {
            return;
        }

        const svgElement = mapRef.current.querySelector("svg");

        if (!svgElement) {
            return;
        }

        function handleMapClick(event) {

            const target = event.target;

            const building = target.closest(".location");

            if (!building) {
                return;
            }

            if (
                document.querySelector(".navigationUI")
                    ?.classList.contains("active")
            ) {
                alert(
                    "Map Access Disabled during Navigation. Exit navigation mode to access the map."
                );
                return;
            }

            const location = locations.find(
                loc => String(loc.id) === String(building.id)
            );

            if (!location) {
                console.log(
                    "No matching location found for SVG ID:",
                    building.id
                );
                return;
            }

            console.log("Selected location:", location);

            const box = building.getBoundingClientRect();
            const mapBox = mapRef.current.getBoundingClientRect();

            setTooltip({
                name: location.name,
                x: box.left - mapBox.left + box.width / 2,
                y: box.top - mapBox.top
            });

            dispatch(setSelectedLocation(location));

            setMenuOpen(false);
        }

        svgElement.addEventListener(
            "click",
            handleMapClick
        );

        return () => {
            svgElement.removeEventListener(
                "click",
                handleMapClick
            );
        };

    }, [mapLoaded, locations, dispatch, setMenuOpen]);


    // Highlight selected building
    useEffect(() => {

        if (!mapRef.current || !mapLoaded) {
            return;
        }

        const buildings = mapRef.current.querySelectorAll(
            ".location"
        );

        buildings.forEach(building => {

            building.classList.remove("selected-building");

            building.style.removeProperty("--selected-fill");
            building.style.removeProperty("--selected-stroke");

        });

        if (!selectedLocation) {
            return;
        }

        const selectedBuilding = [
            ...buildings
        ].find(
            building =>
                String(building.id) === String(selectedLocation.id)
        );

        if (!selectedBuilding) {
            return;
        }

        selectedBuilding.classList.add("selected-building");

        selectedBuilding.style.setProperty(
            "--selected-fill",
            `var(--${selectedLocation.category})`
        );

        selectedBuilding.style.setProperty(
            "--selected-stroke",
            `var(--${selectedLocation.category}_stroke)`
        );

    }, [selectedLocation, mapLoaded]);


    // Draw shortest route
    useEffect(() => {

        if (!mapRef.current || !mapLoaded) {
            return;
        }

        const svg = mapRef.current.querySelector("svg");

        if (!svg) {
            return;
        }

        mapRef.current.querySelectorAll(
            ".road.route-highlight, .road-segment.route-highlight"
        ).forEach(road => {
            road.classList.remove("route-highlight");
        });

        mapRef.current.querySelector(
            "#navigation-route-overlay"
        )?.remove();

        const overlay = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "g"
        );

        overlay.id = "navigation-route-overlay";


        const drawRouteSegment = (d) => {

            const line = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "path"
            );

            line.setAttribute("class", "road route-highlight");
            line.setAttribute("d", d);
            line.setAttribute("fill", "none");

            overlay.appendChild(line);

        };


        if (route.partialSegments?.length) {

            route.partialSegments.forEach(({ start, end }) => {

                drawRouteSegment(
                    `M${start.x} ${start.y}L${end.x} ${end.y}`
                );

            });

        } else {

            route.forEach(roadId => {

                const road = mapRef.current.querySelector(
                    `.road-segment[data-route-segment="${roadId}"]`
                );

                if (road) {
                    drawRouteSegment(
                        road.getAttribute("d")
                    );
                }

            });

        }


        route.connectors?.forEach(({ start, end }) => {

            const line = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "path"
            );

            line.setAttribute("class", "road route-highlight");

            line.setAttribute(
                "d",
                `M${start.x} ${start.y}L${end.x} ${end.y}`
            );

            line.setAttribute("fill", "none");

            overlay.appendChild(line);

        });


        if (overlay.childNodes.length) {
            svg.appendChild(overlay);
        }

    }, [route, mapLoaded]);


    // Category filtering
    useEffect(() => {

        if (!mapRef.current || !mapLoaded) {
            return;
        }

        const buildings = mapRef.current.querySelectorAll(
            ".location"
        );

        buildings.forEach(building => {

            const location = locations.find(
                loc => String(loc.id) === String(building.id)
            );

            if (!location) {
                return;
            }

            building.classList.remove("highlight");

            building.style.removeProperty("--highlight-fill");
            building.style.removeProperty("--highlight-stroke");


            if (
                selectedCategory === "all" ||
                location.category === selectedCategory
            ) {

                building.classList.add("highlight");

                building.style.setProperty(
                    "--highlight-fill",
                    `var(--${location.category})`
                );

                building.style.setProperty(
                    "--highlight-stroke",
                    `var(--${location.category}_stroke)`
                );

            }

        });

    }, [selectedCategory, locations, mapLoaded]);


    return (

        <section className="map-section">

            <div
                id="map-container"
                ref={mapRef}
            />

        </section>

    );

}

export default Map;
