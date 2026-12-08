
import { getCurrentStatus } from "../utils/status";
import { useSelector } from "react-redux";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

<<<<<<< Updated upstream
function InfoPanel({ isInfoOpen, setIsInfoOpen,setCurrentLocation, handleNavigationUI,setToastActive,setToastContent, currentLocationKey = "currentLocation" }) {

=======
function InfoPanel({
    isInfoOpen,
    setIsInfoOpen,
    setCurrentLocation,
    handleNavigationUI,
    setToastActive,
    setToastContent
}) {
>>>>>>> Stashed changes
    const selectedLocation = useSelector(
        state => state.location.selectedLocation
    );

<<<<<<< Updated upstream
    const status = selectedLocation
        ? getCurrentStatus(selectedLocation)
        : null;
=======
    const [viewingOutlets, setViewingOutlets] = useState(false);

    const navigate = useNavigate();

    // Reset outlet view when another location is selected
    useEffect(() => {
        setViewingOutlets(false);
    }, [selectedLocation?.id]);

    if (!selectedLocation) return null;

    const status = getCurrentStatus(selectedLocation);

    const subOutlets = selectedLocation.subOutlets || [];

    const hasSubOutlets = subOutlets.length > 0;

    // Handles both Square 1 and Chitkara Woods data structures
    const getSubOutletList = () => {
        if (subOutlets.length > 0 && subOutlets[0].outlets) {
            return subOutlets;
        }

        return [
            {
                floor: null,
                outlets: subOutlets
            }
        ];
    };

    // Convert outlet ID into a readable name
    const formatOutletName = (outletId) => {
        return outletId
            .split("-")
            .map(word =>
                word.charAt(0).toUpperCase() + word.slice(1)
            )
            .join(" ");
    };

    const handleViewOutlet = (outletId) => {
        navigate(`/food-outlet/${outletId}`);
    };
>>>>>>> Stashed changes

    return (
        <aside id="info-panel">

            <button
                id="info-toggle-btn"
                aria-label={isInfoOpen ? "Close location details" : "Open location details"}
                onClick={() => setIsInfoOpen(prev => !prev)}
            >
                <i
                    className={
                        isInfoOpen
                            ? "fa-solid fa-chevron-down info-down"
                            : "fa-solid fa-chevron-up info-up"
                    }
                ></i>
            </button>

            <div
                id="info-content"
                className={isInfoOpen ? "open" : ""}
            >

                {!viewingOutlets ? (

                    /* LOCATION INFORMATION */
                    <>
                        {selectedLocation.image ? (
                            <img
                                id="location-image"
                                src={selectedLocation.image}
                                alt={selectedLocation.name}
                            />
                        ) : (
                            <div className="no-image">
                                <i className="fa-regular fa-image"></i>
                                <span>No image available</span>
                            </div>
                        )}

                        <h2>{selectedLocation.name}</h2>

                        <p id="info-description">
                            {selectedLocation.description}
                        </p>

                        <p
                            id="info-category"
                            style={{
                                color: `var(--${selectedLocation.category}_stroke)`
                            }}
                        >
                            <strong>Category: </strong>
                            {selectedLocation.category}
                        </p>

                        <p id="status">
                            <strong>Current status: </strong>
                            {status}
                        </p>

                        <section className="info-section">

                            <h4>Facilities</h4>

                            <div className="info-tags">
                                {(selectedLocation.facilities || []).map(
                                    facility => (
                                        <span key={facility}>
                                            {facility}
                                        </span>
                                    )
                                )}
                            </div>

                        </section>
<<<<<<< Updated upstream
                        <button onClick={()=>{
                            setCurrentLocation(selectedLocation);
                            setToastActive(true);
                            setToastContent("currentlocation");
                            localStorage.setItem(currentLocationKey,JSON.stringify(selectedLocation));
    
                        } 
                        }  id="current-location-set-btn">Set as Current Location</button>
                        <button onClick={()=> handleNavigationUI()}
                            id="navigation-btn">Navigate</button>
                        
=======
                        {selectedLocation.category === 'food' && !hasSubOutlets && (
                            <div>
                                <button
                                onClick={()=>navigate(`/food-outlet/${selectedLocation.id}`)}>View -</button>
                            </div>
                        )}

                        {hasSubOutlets && (
                            <section className="info-section">

                                <p>
                                    <strong>Food Outlets</strong>
                                </p>

                                <p>
                                    Explore the food outlets available at this location.
                                </p>

                                <button
                                    onClick={() => setViewingOutlets(true)}
                                    className="view-suboutlets-btn"
                                >
                                    View Sub-outlets
                                </button>

                            </section>
                        )}

                        <button
                            onClick={() => {
                                setCurrentLocation(selectedLocation);
                                setToastActive(true);
                                setToastContent("currentlocation");

                                localStorage.setItem(
                                    "currentLocation",
                                    JSON.stringify(selectedLocation)
                                );
                            }}
                            id="current-location-set-btn"
                        >
                            Set as Current Location
                        </button>

                        <button
                            onClick={() => handleNavigationUI()}
                            id="navigation-btn"
                        >
                            Navigate
                        </button>

>>>>>>> Stashed changes
                    </>

                ) : (

                    /* SUB-OUTLET LIST */
                    <section className="suboutlets-section">

                        <button
                            className="back-btn"
                            onClick={() => setViewingOutlets(false)}
                        >
                            <i className="fa-solid fa-arrow-left"></i>
                            {" "}Back
                        </button>

                        <h2>{selectedLocation.name}</h2>

                        <h3>Food Outlets</h3>

                        {getSubOutletList().map((floorData, index) => (

                            <div
                                className="outlet-floor"
                                key={floorData.floor ?? index}
                            >

                                {floorData.floor !== null && (
                                    <h4>
                                        Floor {floorData.floor}
                                    </h4>
                                )}

                                {floorData.outlets.map(outletId => (

                                    <div
                                        className="suboutlet-card"
                                        key={outletId}
                                    >

                                        <h4>
                                            {formatOutletName(outletId)}
                                        </h4>

                                        <button
                                            onClick={() =>
                                                handleViewOutlet(outletId)
                                            }
                                        >
                                            View Outlet
                                            <i className="fa-solid fa-arrow-right"></i>
                                        </button>

                                    </div>

                                ))}

                            </div>

                        ))}

                    </section>

                )}

            </div>

        </aside>
    );
}

export default InfoPanel;
