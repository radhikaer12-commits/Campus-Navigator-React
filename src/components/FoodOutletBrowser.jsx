
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./foodOutletBrowser.css";

const FOOD_API = "https://campus-navigator-react-production.up.railway.app/foodOutlets";

const UCAMPUS_URL = "https://ucampus.in/";
const SAMPLE_FOOD_IMAGE = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=80";

function getOutletStats(outlet) {
    const items = Object.values(outlet.menu || {});

    const totalSales = items.reduce(
        (total, item) => total + (Number(item.totalSales) || 0),
        0
    );

    const averageRating = items.length
        ? items.reduce(
            (total, item) => total + (Number(item.averageRating) || 0),
            0
        ) / items.length
        : 0;

    const categories = [
        ...new Set(items.map(item => item.category))
    ];

    const hasVeg = items.some(item => item.isVeg);
    const hasNonVeg = items.some(item => !item.isVeg);

    let foodType = "No food information";

    if (hasVeg && hasNonVeg) {
        foodType = "Veg & Non-Veg";
    } else if (hasVeg) {
        foodType = "Vegetarian only";
    } else if (hasNonVeg) {
        foodType = "Non-Veg only";
    }

    return {
        totalSales,
        averageRating: averageRating.toFixed(1),
        categories,
        foodType,
        itemCount: items.length
    };
}

export default function FoodOutletBrowser() {

    const { outletId } = useParams();
    const navigate = useNavigate();

    const [selectedOutlet, setSelectedOutlet] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [view, setView] = useState("outlet");

    const [foodFilter, setFoodFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [sortBy, setSortBy] = useState("default");
    const [topSellersOnly, setTopSellersOnly] = useState(false);
    const [selectedFoodItem, setSelectedFoodItem] = useState(null);

    useEffect(() => {
        if (!selectedFoodItem) return undefined;
        const closeOnEscape = event => {
            if (event.key === "Escape") setSelectedFoodItem(null);
        };
        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [selectedFoodItem]);

    useEffect(() => {
        const isDark = localStorage.getItem("darkMode") === "true";
        document.documentElement.setAttribute(
            "data-theme",
            isDark ? "dark" : "campus"
        );
    }, []);

    useEffect(() => {

        const fetchOutlet = async () => {
            try {
                setLoading(true);
                setError("");
                setSelectedOutlet(null);

                const response = await fetch(
                    `${FOOD_API}/${outletId}`
                );

                if (!response.ok) {
                    throw new Error("Food outlet not found.");
                }

                const data = await response.json();

                setSelectedOutlet(data);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchOutlet();

    }, [outletId]);

    const menuItems = useMemo(() => {

        if (!selectedOutlet) return [];

        let items = Object.entries(
            selectedOutlet.menu || {}
        ).map(([name, details]) => ({
            name,
            ...details,
            image: details.image || SAMPLE_FOOD_IMAGE
        }));

        // Veg / Non-veg filter
        if (foodFilter === "veg") {
            items = items.filter(item => item.isVeg);
        } else if (foodFilter === "nonveg") {
            items = items.filter(item => !item.isVeg);
        }

        // Category filter
        if (categoryFilter !== "all") {
            items = items.filter(
                item => item.category === categoryFilter
            );
        }

        // Top sellers
        if (topSellersOnly) {

            items = [...items]
                .sort((a, b) => b.totalSales - a.totalSales)
                .slice(0, 3);

        } else {

            // Sorting
            switch (sortBy) {

                case "price-low":
                    items.sort((a, b) => a.price - b.price);
                    break;

                case "price-high":
                    items.sort((a, b) => b.price - a.price);
                    break;

                case "rating":
                    items.sort(
                        (a, b) => b.averageRating - a.averageRating
                    );
                    break;

                case "sales":
                    items.sort(
                        (a, b) => b.totalSales - a.totalSales
                    );
                    break;

                default:
                    break;
            }
        }

        return items;

    }, [
        selectedOutlet,
        foodFilter,
        categoryFilter,
        sortBy,
        topSellersOnly
    ]);

    // Get available menu categories
    const categories = selectedOutlet
        ? [
            ...new Set(
                Object.values(selectedOutlet.menu || {}).map(
                    item => item.category
                )
            )
        ]
        : [];

    // Order button
    const handleOrderNow = () => {

        if (
            !UCAMPUS_URL ||
            UCAMPUS_URL === "YOUR_UCAMPUS_APP_URL"
        ) {
            alert("Please configure the uCampus app URL first.");
            return;
        }

        window.open(
            UCAMPUS_URL,
            "_blank",
            "noopener,noreferrer"
        );
    };

    // Back navigation
    const handleBack = () => {

        if (view === "menu") {
            setView("outlet");
            return;
        }

        navigate(-1);
    };

    if (loading) {
        return (
            <div className="food-loading">
                Loading outlet details...
            </div>
        );
    }

    if (error || !selectedOutlet) {
        return (
            <div className="food-error">
                <h2>Outlet not found</h2>
                <p>{error}</p>

                <button onClick={() => navigate(-1)}>
                    Go Back
                </button>
            </div>
        );
    }

    const stats = getOutletStats(selectedOutlet);

    return (

        <div className="food-browser">

            <button
                className="food-back-btn"
                onClick={handleBack}
            >
                <i className="fa-solid fa-arrow-left"></i>
                {" "}Back
            </button>

            {/* OUTLET DETAILS */}

            {view === "outlet" && (

                <section className="outlet-details">

                    <h2>{selectedOutlet.name}</h2>

                    <div className="outlet-stats">

                        <div>
                            <strong>
                                {stats.totalSales.toLocaleString("en-IN")}
                            </strong>
                            <span>Total Sales</span>
                        </div>

                        <div>
                            <strong>
                                <i className="fa-solid fa-star"></i>
                                {" "}{stats.averageRating}
                            </strong>
                            <span>Average Rating</span>
                        </div>

                        <div>
                            <strong>{stats.itemCount}</strong>
                            <span>Menu Items</span>
                        </div>

                    </div>

                    <h4>Outlet Information</h4>

                    <p>
                        <strong>Food Type:</strong>
                        {" "}{stats.foodType}
                    </p>

                    <p>
                        <strong>Categories:</strong>
                        {" "}{stats.categories.join(", ")}
                    </p>

                    <button
                        className="view-menu-btn"
                        onClick={() => setView("menu")}
                    >
                        View Menu
                    </button>

                </section>
            )}

            {/* MENU */}

            {view === "menu" && (

                <section className="outlet-menu">

                    <h2>{selectedOutlet.name} Menu</h2>

                    {/* FOOD PREFERENCE */}

                    <div className="menu-filters">

                        <h4>Food Preference</h4>

                        <div className="filter-buttons">

                            <button
                                className={
                                    foodFilter === "all" ? "active" : ""
                                }
                                onClick={() => setFoodFilter("all")}
                            >
                                All
                            </button>

                            <button
                                className={
                                    foodFilter === "veg" ? "active" : ""
                                }
                                onClick={() => setFoodFilter("veg")}
                            >
                                Veg
                            </button>

                            <button
                                className={
                                    foodFilter === "nonveg" ? "active" : ""
                                }
                                onClick={() => setFoodFilter("nonveg")}
                            >
                                Non-Veg
                            </button>

                        </div>

                        {/* CATEGORY FILTER */}

                        <label>
                            Category

                            <select
                                value={categoryFilter}
                                onChange={e =>
                                    setCategoryFilter(e.target.value)
                                }
                            >
                                <option value="all">
                                    All Categories
                                </option>

                                {categories.map(category => (
                                    <option
                                        key={category}
                                        value={category}
                                    >
                                        {category}
                                    </option>
                                ))}

                            </select>
                        </label>

                        {/* SORTING */}

                        <label>
                            Sort By

                            <select
                                value={sortBy}
                                onChange={e => {
                                    setSortBy(e.target.value);
                                    setTopSellersOnly(false);
                                }}
                            >
                                <option value="default">
                                    Default
                                </option>

                                <option value="price-low">
                                    Price: Low to High
                                </option>

                                <option value="price-high">
                                    Price: High to Low
                                </option>

                                <option value="rating">
                                    Best Ratings
                                </option>

                                <option value="sales">
                                    Highest Sales
                                </option>

                            </select>
                        </label>

                        {/* TOP SELLERS */}

                        <button
                            className={
                                topSellersOnly ? "active" : ""
                            }
                            onClick={() =>
                                setTopSellersOnly(prev => !prev)
                            }
                        >
                            <i className="fa-solid fa-fire"></i>

                            {" "}

                            {topSellersOnly
                                ? "Show All Items"
                                : "Show Top Sellers"}
                        </button>

                    </div>

                    {/* MENU ITEMS */}

                    <div className="menu-items">

                        {menuItems.length === 0 ? (

                            <p>No items match these filters.</p>

                        ) : (

                            menuItems.map(item => (

                                <article
                                    className="menu-item-card"
                                    key={item.name}
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => setSelectedFoodItem(item)}
                                    onKeyDown={event => {
                                        if (event.key === "Enter" || event.key === " ") {
                                            event.preventDefault();
                                            setSelectedFoodItem(item);
                                        }
                                    }}
                                >

                                    <img
                                        className="menu-item-image"
                                        src={item.image}
                                        alt={item.name}
                                        loading="lazy"
                                        onError={event => { event.currentTarget.src = SAMPLE_FOOD_IMAGE; }}
                                    />

                                    <div>

                                        <h4>{item.name}</h4>

                                        <span>{item.category}</span>

                                        <p>
                                            <i
                                                className={`fa-solid ${item.isVeg ? "fa-leaf food-veg-icon" : "fa-drumstick-bite food-nonveg-icon"}`}
                                                aria-hidden="true"
                                            ></i>{" "}
                                            {item.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                                        </p>

                                        <p>
                                            <i className="fa-solid fa-star food-rating-icon" aria-hidden="true"></i>{" "}
                                            {item.averageRating} / 5
                                            {" · "}
                                            {item.totalSales} sales
                                        </p>

                                    </div>

                                    <div className="menu-item-action">
                                        <strong>
                                            ₹{item.price}
                                        </strong>
                                    </div>

                                </article>

                            ))

                        )}

                    </div>

                    {/* ORDER NOW */}

                    <button
                        className="order-now-btn"
                        onClick={handleOrderNow}
                    >
                        Order Now

                        <i className="fa-solid fa-arrow-up-right-from-square"></i>
                    </button>

                </section>
            )}

            {selectedFoodItem && (
                <div
                    className="food-order-overlay"
                    onClick={() => setSelectedFoodItem(null)}
                >
                    <section
                        className="food-order-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="food-order-title"
                        onClick={event => event.stopPropagation()}
                    >
                        <button
                            className="food-order-close"
                            aria-label="Close order information"
                            onClick={() => setSelectedFoodItem(null)}
                        >
                            <i className="fa-solid fa-xmark"></i>
                        </button>
                        <i className="fa-solid fa-bag-shopping food-order-icon"></i>
                        <h2 id="food-order-title">Order {selectedFoodItem.name}</h2>
                        <img
                            className="food-order-image"
                            src={selectedFoodItem.image}
                            alt={selectedFoodItem.name}
                            onError={event => { event.currentTarget.src = SAMPLE_FOOD_IMAGE; }}
                        />
                        <p>Use the Ucampus App to order food.</p>
                        <a href={UCAMPUS_URL} target="_blank" rel="noreferrer">
                            {UCAMPUS_URL}
                            <i className="fa-solid fa-arrow-up-right-from-square"></i>
                        </a>
                        <button
                            className="order-now-btn"
                            onClick={handleOrderNow}
                        >
                            Open Ucampus
                            <i className="fa-solid fa-arrow-up-right-from-square"></i>
                        </button>
                    </section>
                </div>
            )}

        </div>
    );
}
