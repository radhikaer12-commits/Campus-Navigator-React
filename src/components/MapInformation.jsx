import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import Map from "./Map";
import { useSelector, useDispatch } from "react-redux";
import { fetchLocations, setSelectedLocation } from "../redux/locationsSlice";
import { useAuth } from "../Context/AuthContext";
import { getProfileStorageKey } from "../utils/profileStorage";

const CATEGORIES = [
    "academic",
    "administration",
    "food",
    "ground",
    "health",
    "hostel",
    "miscellaneous",
    "parking",
    "parks",
];

export default function MapInformation() {
    const outletContext = useOutletContext();
    const mapTheme = outletContext?.mapTheme || "campus";
    const dispatch = useDispatch();
    const { User } = useAuth();
    const currentLocationKey = getProfileStorageKey("currentLocation", User);
    const recentLocationsKey = getProfileStorageKey("recentLocations", User);

    const selectedLocation = useSelector(
        (state) => state.locations.selectedLocation
    );
    const locations = useSelector((state) => state.locations.items);

    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [statusMsg, setStatusMsg] = useState(null);

    const [locName, setLocName] = useState("");
    const [locCategory, setLocCategory] = useState("");
    const [locDesc, setLocDesc] = useState("");
    const [locType, setLocType] = useState("");
    const [locFacilities, setLocFacilities] = useState("");
    const [locAccess, setLocAccess] = useState("");
    const [weekdaysOpen, setWeekdaysOpen] = useState("");
    const [weekdaysClose, setWeekdaysClose] = useState("");
    const [weekendsOpen, setWeekendsOpen] = useState("");
    const [weekendsClose, setWeekendsClose] = useState("");

    const editMode = Boolean(
        selectedLocation && editingId === selectedLocation.id
    );

    const handleMapLocationSelect = (location) => {
        dispatch(setSelectedLocation(location));
        setEditingId(null);
        setStatusMsg(null);
    };

    useEffect(() => {
        if (!locations || locations.length === 0) {
            dispatch(fetchLocations());
        }
    }, [dispatch, locations]);

    const startEditing = () => {
        if (!selectedLocation) return;
        setLocName(selectedLocation.name || "");
        setLocCategory(selectedLocation.category || "");
        setLocDesc(selectedLocation.description || "");
        setLocType(selectedLocation.type || "");
        setLocFacilities(
            Array.isArray(selectedLocation.facilities)
                ? selectedLocation.facilities.join(", ")
                : ""
        );
        setLocAccess(
            Array.isArray(selectedLocation.access)
                ? selectedLocation.access.join(", ")
                : ""
        );
        setWeekdaysOpen(selectedLocation.schedule?.weekdays?.open || "");
        setWeekdaysClose(selectedLocation.schedule?.weekdays?.close || "");
        setWeekendsOpen(selectedLocation.schedule?.weekends?.open || "");
        setWeekendsClose(selectedLocation.schedule?.weekends?.close || "");
        setStatusMsg(null);
        setEditingId(selectedLocation.id);
    };

    const syncLocalStorage = (updatedLoc) => {
        try {
            const recent = JSON.parse(
                localStorage.getItem(recentLocationsKey) || "[]"
            );
            if (Array.isArray(recent) && recent.length > 0) {
                const updatedRecent = recent.map((item) =>
                    String(item.id) === String(updatedLoc.id) ? updatedLoc : item
                );
                localStorage.setItem(
                    recentLocationsKey,
                    JSON.stringify(updatedRecent)
                );
            }

            const currentRaw = localStorage.getItem(currentLocationKey);
            if (currentRaw) {
                const current = JSON.parse(currentRaw);
                if (current && String(current.id) === String(updatedLoc.id)) {
                    localStorage.setItem(
                        currentLocationKey,
                        JSON.stringify(updatedLoc)
                    );
                }
            }
        } catch {
            // Ignore malformed localStorage entries
        }
    };

    const handleLocationChangesSave = async (e) => {
        e.preventDefault();
        if (!selectedLocation) return;

        setSaving(true);
        setStatusMsg(null);

        const parseList = (str) =>
            str
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);

        const changedLoc = {
            ...selectedLocation,
            name: locName.trim(),
            category: locCategory.trim(),
            description: locDesc.trim(),
            type: locType.trim(),
            facilities: parseList(locFacilities),
            access: parseList(locAccess),
            schedule: {
                weekdays: {
                    open: weekdaysOpen.trim(),
                    close: weekdaysClose.trim(),
                },
                weekends: {
                    open: weekendsOpen.trim(),
                    close: weekendsClose.trim(),
                },
            },
        };

        try {
            const response = await fetch(
                `https://campus-navigator-react-production.up.railway.app/locations/${selectedLocation.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(changedLoc),
                }
            );

            if (!response.ok) {
                throw new Error(`Server responded with ${response.status}`);
            }

            const updatedLoc = await response.json();

            dispatch(setSelectedLocation(updatedLoc));
            dispatch(fetchLocations());
            syncLocalStorage(updatedLoc);

            setEditingId(null);
            setStatusMsg({
                type: "success",
                text: "Changes saved and updated across the site.",
            });
        } catch (err) {
            setStatusMsg({
                type: "error",
                text: `Failed to save changes: ${err.message}`,
            });
        } finally {
            setSaving(false);
        }
    };

    const styles = {
        container: {
            display: "flex",
            flexDirection: "row",
            flexWrap: "wrap",
            gap: "20px",
            alignItems: "flex-start",
            width: "100%",
            padding: "16px",
        },
        mapWrapper: {
            flex: "2 1 520px",
            minWidth: "300px",
            border: "1px solid var(--admin-border)",
            borderRadius: "10px",
            backgroundColor: "var(--admin-selected)",
            overflow: "hidden",
        },
        infoWrapper: {
            flex: "1 1 320px",
            minWidth: "280px",
            maxWidth: "460px",
            border: "1px solid var(--admin-border)",
            borderRadius: "10px",
            backgroundColor: "var(--admin-surface)",
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
        },
        image: {
            width: "100%",
            height: "180px",
            objectFit: "cover",
            borderRadius: "8px",
        },
        badge: {
            display: "inline-block",
            padding: "4px 10px",
            borderRadius: "999px",
            fontSize: "0.8rem",
            fontWeight: 600,
            textTransform: "capitalize",
            backgroundColor: selectedLocation?.category
                ? `var(--${selectedLocation.category}, var(--all))`
                : "var(--all)",
            color: selectedLocation?.category
                ? `var(--${selectedLocation.category}_stroke, var(--all_stroke))`
                : "var(--all_stroke)",
            border: `1px solid ${
                selectedLocation?.category
                    ? `var(--${selectedLocation.category}_stroke, var(--all_stroke))`
                    : "var(--all_stroke)"
            }`,
            alignSelf: "flex-start",
        },
        tagList: {
            display: "flex",
            flexWrap: "wrap",
            gap: "6px",
            marginTop: "4px",
        },
        tag: {
            fontSize: "0.8rem",
            padding: "3px 8px",
            borderRadius: "6px",
            backgroundColor: "var(--admin-selected)",
            color: "var(--admin-selected-text)",
            border: "1px solid var(--admin-border)",
        },
        fieldGroup: {
            display: "flex",
            flexDirection: "column",
            gap: "4px",
        },
        label: {
            fontSize: "0.85rem",
            fontWeight: 600,
        },
        input: {
            padding: "8px 10px",
            borderRadius: "6px",
            border: "1px solid var(--admin-border)",
            fontSize: "0.95rem",
            width: "100%",
            backgroundColor: "var(--admin-surface)",
            color: "var(--text-primary)",
        },
        buttonRow: {
            display: "flex",
            gap: "10px",
            marginTop: "8px",
        },
        primaryBtn: {
            padding: "8px 16px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "var(--admin-accent)",
            color: "var(--surface)",
            fontWeight: 600,
            cursor: "pointer",
        },
        secondaryBtn: {
            padding: "8px 16px",
            borderRadius: "6px",
            border: "1px solid var(--admin-border)",
            backgroundColor: "var(--admin-surface)",
            color: "var(--text-primary)",
            fontWeight: 600,
            cursor: "pointer",
        },
    };

    return (
        <div className="admin-map-editor" style={styles.container}>
            <div style={styles.mapWrapper}>
                <Map mapTheme={mapTheme} onLocationSelect={handleMapLocationSelect} />
            </div>

            <div style={styles.infoWrapper}>
                {statusMsg && (
                    <div
                        style={{
                            padding: "8px 12px",
                            borderRadius: "6px",
                            fontSize: "0.88rem",
                            backgroundColor: "var(--admin-selected)",
                            color: "var(--text-primary)",
                            border: "1px solid var(--admin-border)",
                        }}
                    >
                        {statusMsg.text}
                    </div>
                )}

                {!selectedLocation && (
                    <p style={{ color: "var(--text-secondary)", lineHeight: 1.5 }}>
                        Click on any location on the map to view and edit its
                        information.
                    </p>
                )}

                {selectedLocation && !editMode && (
                    <>
                        {selectedLocation.image && (
                            <img
                                src={selectedLocation.image}
                                alt={selectedLocation.name}
                                style={styles.image}
                            />
                        )}

                        <h3 style={{ margin: 0 }}>{selectedLocation.name}</h3>

                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                            {selectedLocation.category && (
                                <span style={styles.badge}>
                                    {selectedLocation.category}
                                </span>
                            )}
                            {selectedLocation.type && (
                                <span style={styles.tag}>
                                    Type: {selectedLocation.type}
                                </span>
                            )}
                        </div>

                        <p style={{ margin: 0, lineHeight: 1.5 }}>
                            {selectedLocation.description || "No description provided."}
                        </p>

                        {selectedLocation.schedule && (
                            <div style={{ fontSize: "0.88rem" }}>
                                <strong>Schedule:</strong>
                                <div>
                                    Weekdays:{" "}
                                    {selectedLocation.schedule.weekdays?.open || "—"} –{" "}
                                    {selectedLocation.schedule.weekdays?.close || "—"}
                                </div>
                                <div>
                                    Weekends:{" "}
                                    {selectedLocation.schedule.weekends?.open || "—"} –{" "}
                                    {selectedLocation.schedule.weekends?.close || "—"}
                                </div>
                            </div>
                        )}

                        {selectedLocation.access?.length > 0 && (
                            <div>
                                <strong style={{ fontSize: "0.88rem" }}>Access:</strong>
                                <div style={styles.tagList}>
                                    {selectedLocation.access.map((item) => (
                                        <span key={item} style={styles.tag}>
                                            {item}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {selectedLocation.facilities?.length > 0 && (
                            <div>
                                <strong style={{ fontSize: "0.88rem" }}>
                                    Facilities:
                                </strong>
                                <div style={styles.tagList}>
                                    {selectedLocation.facilities.map((facility) => (
                                        <span key={facility} style={styles.tag}>
                                            {facility}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div style={styles.buttonRow}>
                            <button
                                type="button"
                                style={styles.primaryBtn}
                                onClick={startEditing}
                            >
                                Edit Info
                            </button>
                        </div>
                    </>
                )}

                {selectedLocation && editMode && (
                    <form
                        onSubmit={handleLocationChangesSave}
                        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
                    >
                        <h3 style={{ margin: 0 }}>Edit Location</h3>

                        <div style={styles.fieldGroup}>
                            <label style={styles.label}>Name</label>
                            <input
                                type="text"
                                style={styles.input}
                                placeholder="Enter name of the location"
                                value={locName}
                                onChange={(e) => setLocName(e.target.value)}
                                required
                            />
                        </div>

                        <div style={styles.fieldGroup}>
                            <label style={styles.label}>Category</label>
                            <select
                                style={styles.input}
                                value={locCategory}
                                onChange={(e) => setLocCategory(e.target.value)}
                            >
                                {!CATEGORIES.includes(locCategory) && locCategory && (
                                    <option value={locCategory}>{locCategory}</option>
                                )}
                                {CATEGORIES.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div style={styles.fieldGroup}>
                            <label style={styles.label}>Type</label>
                            <input
                                type="text"
                                style={styles.input}
                                placeholder="Enter location type"
                                value={locType}
                                onChange={(e) => setLocType(e.target.value)}
                            />
                        </div>

                        <div style={styles.fieldGroup}>
                            <label style={styles.label}>Description</label>
                            <textarea
                                rows={3}
                                style={styles.input}
                                placeholder="Enter description"
                                value={locDesc}
                                onChange={(e) => setLocDesc(e.target.value)}
                            />
                        </div>

                        <div style={styles.fieldGroup}>
                            <label style={styles.label}>
                                Facilities (comma-separated)
                            </label>
                            <input
                                type="text"
                                style={styles.input}
                                placeholder="Wi-Fi, Reading Area, ..."
                                value={locFacilities}
                                onChange={(e) => setLocFacilities(e.target.value)}
                            />
                        </div>

                        <div style={styles.fieldGroup}>
                            <label style={styles.label}>
                                Access (comma-separated)
                            </label>
                            <input
                                type="text"
                                style={styles.input}
                                placeholder="Students, Faculty, Staff"
                                value={locAccess}
                                onChange={(e) => setLocAccess(e.target.value)}
                            />
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Weekdays Open</label>
                                <input
                                    type="text"
                                    style={styles.input}
                                    placeholder="09:00"
                                    value={weekdaysOpen}
                                    onChange={(e) => setWeekdaysOpen(e.target.value)}
                                />
                            </div>
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Weekdays Close</label>
                                <input
                                    type="text"
                                    style={styles.input}
                                    placeholder="17:00"
                                    value={weekdaysClose}
                                    onChange={(e) => setWeekdaysClose(e.target.value)}
                                />
                            </div>
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Weekends Open</label>
                                <input
                                    type="text"
                                    style={styles.input}
                                    placeholder="09:00"
                                    value={weekendsOpen}
                                    onChange={(e) => setWeekendsOpen(e.target.value)}
                                />
                            </div>
                            <div style={styles.fieldGroup}>
                                <label style={styles.label}>Weekends Close</label>
                                <input
                                    type="text"
                                    style={styles.input}
                                    placeholder="17:00"
                                    value={weekendsClose}
                                    onChange={(e) => setWeekendsClose(e.target.value)}
                                />
                            </div>
                        </div>

                        <div style={styles.buttonRow}>
                            <button
                                type="submit"
                                style={styles.primaryBtn}
                                disabled={saving}
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                            <button
                                type="button"
                                style={styles.secondaryBtn}
                                onClick={() => setEditingId(null)}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
