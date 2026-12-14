import { lazy, Suspense, useEffect } from "react";
import { useAuth } from "./Context/AuthContext";
import { getProfileStorageKey } from "./utils/profileStorage";
import { saveNotification } from "./utils/getNotifications";
import LandingPage from "./components/LandingPage";
import CampusNavigator from "./components/CampusNavigator";
import { Routes, Route, Navigate, useParams } from "react-router-dom"
import { CampusLegend } from "./components/CampusLegend";
import Admin from "./components/Admin";
import Userfeedback from "./components/Userfeedback";

import "./App.css";
import "./components/howtouse.css";
import "./components/navigationui.css";
import "./components/mylocation.css";
import "./components/searchfilter.css";
import "./components/mapthemepalette.css";
import "./components/filters.css";
import "./components/infopanel.css";
import "./components/ui/toast.css";
import "./components/ui/modal.css";
import "./components/mobilemenu.css";
import "./components/notifications.css";
import "./components/recentlocations.css";
import "./components/profile.css";
import Profile from "./components/Profile";
import UserProfile from "./components/UserProfile";
import MapInformation from "./components/MapInformation";
import FeedbackForm from "./components/FeedbackForm";
import "./components/responsive.css";

import FoodOutletBrowser from "./components/FoodOutletBrowser";
import Events from "./components/Events";
import EventsCalendar from "./components/EventsCalendar";
import EventsLayout from "./components/EventsLayout";
import EventRegistration from "./components/EventRegistration";
import MyRegistrations from "./components/MyRegistrations";
const AdminGraphs = lazy(() => import("./components/AdminGraphs"));

function RequireAdmin({ children }) {
  const { User } = useAuth();

  if (!User) return <Navigate to="/users/" replace />;
  if (User.role !== "admin") return <Navigate to="/campus-navigator" replace />;

  return children;
}

function RequireUserProfile() {
  const { User } = useAuth();
  const { userId } = useParams();

  if (!User) return <Navigate to="/users/" replace />;
  if (String(User.id) !== String(userId)) {
    return <Navigate to={`/users/${User.id}`} replace />;
  }

  return <UserProfile />;
}


function App() {
  const { User } = useAuth();

  useEffect(() => {
    const applySavedTheme = () => {
      const darkMode = localStorage.getItem("darkMode") === "true";
      document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "campus");
    };

    applySavedTheme();
    window.addEventListener("storage", applySavedTheme);
    window.addEventListener("campus-dark-mode-updated", applySavedTheme);
    return () => {
      window.removeEventListener("storage", applySavedTheme);
      window.removeEventListener("campus-dark-mode-updated", applySavedTheme);
    };
  }, []);

  useEffect(() => {
    const remindersKey = getProfileStorageKey("event-reminders", User);
    const checkReminders = () => {
      let reminders;
      try {
        const saved = JSON.parse(localStorage.getItem(remindersKey) || "[]");
        reminders = Array.isArray(saved) ? saved : [];
      } catch {
        reminders = [];
      }

      const now = Date.now();
      let changed = false;
      const dueReminders = [];
      const updatedReminders = reminders.map(reminder => {
        if (reminder.triggered || reminder.expired) return reminder;

        // Older event-start reminders used a 30-minute lead time; don't send a stale message.
        if (reminder.type === "event-start" && reminder.version !== 2) {
          changed = true;
          return { ...reminder, expired: true };
        }

        const dueAt = Number(reminder.dueAt);
        const expiresAt = Number(reminder.expiresAt);
        if (!Number.isFinite(dueAt) || !Number.isFinite(expiresAt)) {
          changed = true;
          return { ...reminder, expired: true };
        }
        if (now >= expiresAt) {
          changed = true;
          return { ...reminder, expired: true, expiredAt: new Date(now).toISOString() };
        }
        if (now < dueAt) return reminder;
        if (reminder.type === "event-start" && now - dueAt > 5_000) {
          changed = true;
          return { ...reminder, expired: true, expiredAt: new Date(now).toISOString() };
        }

        changed = true;
        dueReminders.push(reminder);
        return { ...reminder, triggered: true, triggeredAt: new Date(now).toISOString() };
      });

      // Mark due reminders before creating notifications so refreshes cannot send them twice.
      if (changed) {
        localStorage.setItem(remindersKey, JSON.stringify(updatedReminders));
      }

      dueReminders.forEach(reminder => {
        const message = reminder.type === "registration-open"
          ? `Registrations for ${reminder.eventName} are now open!`
          : `You have ${reminder.eventName} at ${reminder.location} in 5 minutes!`;
        const action = reminder.type === "registration-open"
          ? {
              label: "Register Now",
              to: `/events/registeringuser?eventId=${encodeURIComponent(reminder.eventId)}`
            }
          : { label: "View Event", to: "/events/exploreevents" };

        saveNotification(message, User, action);
        if ("Notification" in window && Notification.permission === "granted") {
          try {
            new Notification("Campus event reminder", { body: message });
          } catch {
            // Keep the in-app notification if browser notifications are unavailable.
          }
        }
      });

      if (changed) {
        window.dispatchEvent(new Event("campus-event-reminders-updated"));
      }
    };

    checkReminders();
    const timer = window.setInterval(checkReminders, 1000);
    const checkOnReturn = () => {
      if (document.visibilityState === "visible") checkReminders();
    };
    window.addEventListener("focus", checkOnReturn);
    document.addEventListener("visibilitychange", checkOnReturn);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", checkOnReturn);
      document.removeEventListener("visibilitychange", checkOnReturn);
    };
  }, [User]);

  return (
    <Routes>
      <Route path='/' element={<LandingPage />}></Route>
      <Route path='/campus-navigator' element={<CampusNavigator />}></Route>
      <Route
        path="/food-outlet/:outletId"
        element={<FoodOutletBrowser />}
      />
      <Route path="/events" element={<EventsLayout />}>
        <Route index element={<Navigate to="exploreevents" replace />} />
        <Route path="exploreevents" element={<Events />} />
        <Route path="registeringuser" element={<EventRegistration />} />
        <Route path="my-registrations" element={<MyRegistrations />} />
        <Route path="calendar" element={<EventsCalendar />} />
      </Route>

      <Route
        path="/campuslegend"
        element={<CampusLegend />}
      />
      <Route
        path="/users/"
        element={<Profile />}>

      </Route>
      <Route path="users/:userId"
        element={<RequireUserProfile />}>

      </Route>
      <Route path='/admin' element={<RequireAdmin><Admin /></RequireAdmin>}>
        <Route path='userfeedback' element={<Userfeedback />}></Route>
        <Route path='editing-map-locations' element={<MapInformation />}></Route>
        <Route
          path='graphs'
          element={
            <Suspense fallback={<p>Loading graphs...</p>}>
              <AdminGraphs />
            </Suspense>
          }
        />
      </Route>
      <Route path='/feedback-form' element={<FeedbackForm />}></Route>

    </Routes>

  );
}
export default App;
