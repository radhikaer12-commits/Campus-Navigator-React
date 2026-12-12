import { useEffect, useRef, useState } from "react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";
import "./adminGraphs.css";

const API_URL = "https://campus-navigator-react-production.up.railway.app";

const CATEGORIES = [
    { key: "academic", label: "Academic" },
    { key: "administration", label: "Administrative" },
    { key: "ground", label: "Grounds" },
    { key: "hostel", label: "Hostels" },
    { key: "food", label: "Food" },
    { key: "parking", label: "Parking" },
    { key: "health", label: "Health" },
    { key: "parks", label: "Parks" },
    { key: "miscellaneous", label: "Other" }
];

let localNotificationSync;

function readStoredNotifications() {
    const storedNotifications = [];

    Object.keys(localStorage).forEach((key) => {
        if (!key.startsWith("profile-") || !key.endsWith("-campus-notifications")) {
            return;
        }

        const account = key
            .replace(/^profile-/, "")
            .replace(/-campus-notifications$/, "");

        if (account === "admin" || account.startsWith("admin-")) return;

        try {
            const notifications = JSON.parse(localStorage.getItem(key) || "[]");
            if (!Array.isArray(notifications)) return;

            notifications.forEach((notification) => {
                storedNotifications.push({
                    ...notification,
                    userId: account,
                    userRole: account === "guest" ? "guest" : "user"
                });
            });
        } catch {
            // Skip unreadable local notification data.
        }
    });

    return storedNotifications;
}

async function saveLocalNotificationsToDatabase() {
    if (localNotificationSync) return localNotificationSync;

    localNotificationSync = saveNotifications();
    try {
        await localNotificationSync;
    } finally {
        localNotificationSync = null;
    }
}

async function saveNotifications() {
    const response = await fetch(`${API_URL}/notifications`);
    if (!response.ok) throw new Error("Could not load notifications.");

    const savedNotifications = await response.json();
    const savedIds = new Set(savedNotifications.map((item) => (
        item.sourceId || `${item.userId}|${item.message}|${item.dateTime}`
    )));

    for (const notification of readStoredNotifications()) {
        const sourceId = notification.id;
        const duplicateKey = `${notification.userId}|${notification.message}|${notification.dateTime}`;
        if (savedIds.has(sourceId) || savedIds.has(duplicateKey)) continue;

        const saveResponse = await fetch(`${API_URL}/notifications`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...notification, sourceId })
        });

        if (saveResponse.ok) {
            savedIds.add(sourceId);
            savedIds.add(duplicateKey);
        }
    }
}

function getNotificationTarget(notification) {
    const message = notification.message || "";

    if (message.startsWith("Search selected: ")) {
        return { name: message.slice("Search selected: ".length).replace(/[.!?]+$/, ""), type: "searched" };
    }

    if (message.startsWith("Navigation started to ")) {
        const target = message.slice("Navigation started to ".length).split(" from ")[0];
        return { name: target.replace(/[.!?]+$/, ""), type: "navigated" };
    }

    return null;
}

function getHourFromNotification(dateTime) {
    const time = String(dateTime || "").match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?/i);
    if (!time) return null;

    let hour = Number(time[1]);
    const period = time[3]?.toLowerCase();
    if (period) hour = (hour % 12) + (period === "pm" ? 12 : 0);

    return hour >= 0 && hour < 24 ? hour : null;
}

export default function AdminGraphs() {
    const [feedbacks, setFeedbacks] = useState([]);
    const [categoryCounts, setCategoryCounts] = useState({});
    const [searchedCounts, setSearchedCounts] = useState({});
    const [navigatedCounts, setNavigatedCounts] = useState({});
    const [usageByHour, setUsageByHour] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const hasLoaded = useRef(false);

    useEffect(() => {
        if (hasLoaded.current) return;
        hasLoaded.current = true;

        async function loadGraphs() {
            try {
                setError("");
                await saveLocalNotificationsToDatabase();

                const [feedbackResponse, notificationResponse, locationResponse] = await Promise.all([
                    fetch(`${API_URL}/feedbacks`),
                    fetch(`${API_URL}/notifications`),
                    fetch(`${API_URL}/locations`)
                ]);

                if (!feedbackResponse.ok || !notificationResponse.ok || !locationResponse.ok) {
                    throw new Error("Could not load graph data from the database.");
                }

                const [savedFeedbacks, notifications, locations] = await Promise.all([
                    feedbackResponse.json(),
                    notificationResponse.json(),
                    locationResponse.json()
                ]);

                setFeedbacks(Array.isArray(savedFeedbacks) ? savedFeedbacks : []);

                const counts = Object.fromEntries(CATEGORIES.map(({ key }) => [key, 0]));
                const searched = { ...counts };
                const navigated = { ...counts };
                const hourlyUsage = Array.from({ length: 24 }, (_, hour) => ({
                    hour,
                    time: `${String(hour).padStart(2, "0")}:00`,
                    uses: 0
                }));

                const userNotifications = notifications.filter(
                    (notification) => notification.userRole !== "admin"
                );

                userNotifications.forEach((notification) => {
                    const hour = getHourFromNotification(notification.dateTime);
                    if (hour !== null) hourlyUsage[hour].uses += 1;

                    const target = getNotificationTarget(notification);
                    if (!target) return;

                    const place = locations.find(
                        (location) => location.name.toLowerCase() === target.name.toLowerCase()
                    );
                    if (!place || !Object.hasOwn(counts, place.category)) return;

                    counts[place.category] += 1;
                    if (target.type === "searched") searched[place.category] += 1;
                    if (target.type === "navigated") navigated[place.category] += 1;
                });

                setCategoryCounts(counts);
                setSearchedCounts(searched);
                setNavigatedCounts(navigated);
                setUsageByHour(hourlyUsage);

                const peakUsage = hourlyUsage.reduce(
                    (peak, item) => item.uses > peak.uses ? item : peak,
                    { hour: null, uses: 0 }
                );

                const statsResponse = await fetch(`${API_URL}/categoryStats`);
                const savedStats = statsResponse.ok ? await statsResponse.json() : [];
                const stats = {
                    categories: counts,
                    searched,
                    navigated,
                    usageByHour: hourlyUsage.map(({ hour, uses }) => ({ hour, uses })),
                    peakHour: peakUsage.hour,
                    updatedAt: new Date().toISOString()
                };
                const existingStats = Array.isArray(savedStats)
                    ? savedStats[0]
                    : null;

                await fetch(
                    existingStats
                        ? `${API_URL}/categoryStats/${encodeURIComponent(existingStats.id)}`
                        : `${API_URL}/categoryStats`,
                    {
                        method: existingStats ? "PUT" : "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(stats)
                    }
                );
            } catch {
                setError("Start the JSON server to load feedback and usage graphs.");
            } finally {
                setLoading(false);
            }
        }

        loadGraphs();
    }, []);

    const feedbackRatings = [1, 2, 3, 4, 5].map((rating) => ({
        rating,
        count: feedbacks.filter((feedback) => Number(feedback.rating) === rating).length
    }));
    const totalCategoryEvents = Object.values(categoryCounts).reduce((sum, count) => sum + count, 0);
    const totalNotifications = usageByHour.reduce((sum, item) => sum + item.uses, 0);
    const peakUsage = usageByHour.reduce(
        (peak, item) => item.uses > peak.uses ? item : peak,
        { time: "—", uses: 0 }
    );
    const categoryChartData = CATEGORIES
        .filter(({ key }) => categoryCounts[key] > 0)
        .map(({ key, label }) => ({
            name: label,
            key,
            value: categoryCounts[key],
            searched: searchedCounts[key] || 0,
            navigated: navigatedCounts[key] || 0
        }));

    return (
        <section className="admin-graphs">
            <h2>Graphs</h2>
            <p className="admin-graphs-intro">Feedback and campus activity summaries.</p>

            {loading && <p>Loading graphs…</p>}
            {error && <p className="admin-graphs-error">{error}</p>}

            {!loading && !error && (
                <div className="admin-graph-grid">
                    <article className="admin-graph-card">
                        <div className="admin-graph-card-heading">
                            <div>
                                <h3>User feedback ratings</h3>
                                <p>Ratings submitted by users</p>
                            </div>
                            <strong className="admin-graph-total">{feedbacks.length}</strong>
                        </div>

                        {feedbacks.length === 0 ? (
                            <p>No feedback has been submitted yet.</p>
                        ) : (
                            <div className="admin-chart-wrap">
                                <ResponsiveContainer width="100%" height={260}>
                                    <BarChart data={feedbackRatings} margin={{ top: 8, right: 8, left: -18, bottom: 8 }}>
                                        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                                        <XAxis dataKey="rating" tickFormatter={(rating) => `${rating} / 5`} tick={{ fill: "var(--text-secondary)" }} />
                                        <YAxis allowDecimals={false} tick={{ fill: "var(--text-secondary)" }} />
                                        <Tooltip contentStyle={{ backgroundColor: "var(--surface)", color: "var(--text-primary)", borderColor: "var(--border)" }} />
                                        <Bar dataKey="count" name="Feedbacks" fill="var(--text-accent)" radius={[5, 5, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </article>

                    <article className="admin-graph-card">
                        <div className="admin-graph-card-heading">
                            <div>
                                <h3>Most searched and navigated categories</h3>
                                <p>Counts come from non-admin notifications</p>
                            </div>
                            <strong className="admin-graph-total">{totalCategoryEvents}</strong>
                        </div>

                        {totalCategoryEvents === 0 ? (
                            <p>No search or navigation activity is available yet.</p>
                        ) : (
                            <div className="admin-chart-wrap">
                                <ResponsiveContainer width="100%" height={300}>
                                    <PieChart>
                                        <Pie data={categoryChartData} dataKey="value" nameKey="name" outerRadius={100} label={{ fill: "var(--admin-selected-text)", fontSize: 11 }}>
                                            {categoryChartData.map((item) => (
                                                <Cell key={item.key} fill={`var(--${item.key})`} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ backgroundColor: "var(--surface)", color: "var(--text-primary)", borderColor: "var(--border)" }} formatter={(value, name, item) => [
                                            `${value} (${item.payload.searched} searched, ${item.payload.navigated} navigated)`,
                                            name
                                        ]} />
                                        <Legend wrapperStyle={{ color: "var(--text-secondary)" }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </article>

                    <article className="admin-graph-card admin-peak-card">
                        <div className="admin-graph-card-heading">
                            <div>
                                <h3>Peak campus navigator usage time</h3>
                                <p>All notification activity from non-admin users</p>
                            </div>
                            <strong className="admin-graph-total">{peakUsage.time}</strong>
                        </div>

                        {totalNotifications === 0 ? (
                            <p>No user notification times are available yet.</p>
                        ) : (
                            <div className="admin-chart-wrap">
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={usageByHour} margin={{ top: 8, right: 8, left: -18, bottom: 8 }}>
                                        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                                        <XAxis dataKey="time" interval={2} angle={-25} textAnchor="end" height={50} tick={{ fill: "var(--text-secondary)", fontSize: 11 }} />
                                        <YAxis allowDecimals={false} tick={{ fill: "var(--text-secondary)" }} />
                                        <Tooltip contentStyle={{ backgroundColor: "var(--surface)", color: "var(--text-primary)", borderColor: "var(--border)" }} labelFormatter={(time) => `${time} (local time)`} />
                                        <Bar dataKey="uses" name="Notifications" fill="var(--text-accent)" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                                <p className="admin-peak-summary">
                                    Busiest hour: <strong>{peakUsage.time}</strong> with <strong>{peakUsage.uses}</strong> notifications.
                                </p>
                            </div>
                        )}
                    </article>
                </div>
            )}
        </section>
    );
}
