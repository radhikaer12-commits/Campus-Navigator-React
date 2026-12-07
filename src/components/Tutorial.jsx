import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import "./Tutorial.css";
function Tutorial({ active, onClose, setFiltersOpen, setIsInfoOpen, setToastContent, setToastActive, setSearchBar,
    setSelectedLocation
}) {
    const [step, setStep] = useState(0);
    const [highlight, setHighlight] = useState(null);
    const locations = useSelector(state => state.locations.items);

    const steps = [
        {
            selector: ".search-container",
            title: "Search for a location",
            text: "Use the search bar to find buildings, food outlets, hostels, parking areas, and other campus locations.",
            action: () => setSearchBar(true)
        },
        {
            selector: "#filters",
            title: "Filter locations",
            text: "Use the category filters to quickly find Academic, Food, Hostel, Administration, Parking, and Park locations.",
            action: () => setFiltersOpen(true)
        },
        {
            selector: "#edison-block",
            title: "Explore the map",
            text: "Tap a building or location on the map to explore it and view more information.",
            action: () => {
                const location = locations.find(item => item.id === 'edison-block');
                if (location) setSelectedLocation(location);
            }
        },
        {
            selector: "#info-content",
            title: "View location information",
            text: "The information panel shows details such as facilities, accessibility, timings, and availability.",
            action: () => setIsInfoOpen(true)
        },
        {
            selector: "#navigation-btn",
            title: "Navigate to a location",
            text: "Choose Navigate to find the shortest route to your selected destination.",
            action: () => {
                setIsInfoOpen(true)
            }
        },
        {
            selector: ".map-section",
            title: "Zoom and pan",
            text: "Zoom in or out and drag the map to explore different areas of the campus.",
            action: () => setIsInfoOpen(false)
        },
        {
            selector: "#recent-locations-btn",
            title: "Recent locations",
            text: "Open Recent Locations from the campus navbar to quickly find places you viewed earlier."
        }
    ];

    const closeStepAction = (currentStep) => {
        if (currentStep === 1) {
            setFiltersOpen(false);
        } else if (currentStep === 3) {
            setIsInfoOpen(false);
        }
    };
    useEffect(() => {
        if (!active) return;

        setStep(0);
    }, [active]);


    useEffect(() => {
        if (!active) {
            setHighlight(null);
            return;
        }

        const currentStep = steps[step];

        if (!currentStep) return;

        let scrollTimeout;
        let highlightTimeout;
        let retryTimeout;
        let firstFrame;
        let secondFrame;

        const updateHighlight = (retryCount = 0) => {
            const element = document.querySelector(
                currentStep.selector
            );

            if (!element) {
                setHighlight(null);
                if (retryCount < 10) {
                    retryTimeout = setTimeout(() => updateHighlight(retryCount + 1), 100);
                }
                return;
            }

            const rect = element.getBoundingClientRect();

            setHighlight({
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height
            });
        };

        currentStep.action?.();

        if (currentStep.selector === "#navigation-btn") {
            scrollTimeout = setTimeout(() => {
                const button = document.querySelector("#navigation-btn");
                const infoContent = document.querySelector("#info-content");

                if (button && infoContent) {
                    const buttonRect = button.getBoundingClientRect();
                    const contentRect = infoContent.getBoundingClientRect();

                    infoContent.scrollTo({
                        top:
                            infoContent.scrollTop +
                            buttonRect.top -
                            contentRect.top -
                            infoContent.clientHeight / 2 +
                            buttonRect.height / 2,
                        behavior: "smooth"
                    });

                    highlightTimeout = setTimeout(
                        updateHighlight,
                        400
                    );
                } else {
                    updateHighlight();
                }
            }, 300);
        } else {
            firstFrame = requestAnimationFrame(() => {
                secondFrame = requestAnimationFrame(updateHighlight);
            });
        }

        return () => {
            clearTimeout(scrollTimeout);
            clearTimeout(highlightTimeout);
            clearTimeout(retryTimeout);
            cancelAnimationFrame(firstFrame);
            cancelAnimationFrame(secondFrame);
        };
    }, [active, step]);


    if (!active) return null;

    const currentStep = steps[step];

    const handleNext = () => {
        closeStepAction(step);
        if (step < steps.length - 1) {
            setStep(step + 1);
        }
    };

    const handleFinish = () => {
        closeStepAction(step);
        setFiltersOpen(false);
        setSearchBar(false);
        setIsInfoOpen(false);
        setToastContent("tutorial-end");
        setToastActive(true);
        setSelectedLocation(null);
        onClose();
    };

    const handleBack = () => {
        closeStepAction(step);
        if (step > 0) {
            setStep(step - 1);
        }
    };

    return (
        <div id="tutorial-overlay">

            {highlight && (
                <div
                    className="tutorial-highlight"
                    style={{
                        top: highlight.top,
                        left: highlight.left,
                        width: highlight.width,
                        height: highlight.height
                    }}
                />
            )}

            <div className="tutorial-tooltip">

                <div className="tutorial-step-count">
                    Step {step + 1}
                </div>

                <h3>
                    {currentStep.title}
                </h3>

                <p>
                    {currentStep.text}
                </p>

                <div className="tutorial-controls">

                    {step > 0 && (
                        <button
                            className="tutorial-back-btn"
                            onClick={handleBack}
                        >
                            Back
                        </button>
                    )}

                    {step < steps.length - 1 ? (
                        <button
                            className="tutorial-next-btn"
                            onClick={handleNext}
                        >
                            Next
                        </button>
                    ) : (
                        <button
                            className="tutorial-finish-btn"
                            onClick={handleFinish}
                        >
                            Finish
                        </button>
                    )}

                </div>

            </div>

        </div>
    );
}

export default Tutorial;
