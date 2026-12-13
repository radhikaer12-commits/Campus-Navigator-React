import { lazy, Suspense, useEffect } from "react";
import { useAuth } from "./Context/AuthContext";
import { getProfileStorageKey } from "./utils/profileStorage";
import { saveNotification } from "./utils/getNotifications";
import LandingPage from "./components/LandingPage";
import CampusNavigator from "./components/CampusNavigator";
import { Routes, Route, Navigate } from "react-router-dom"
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
import EventsLayout from "./components/EventsLayout";
import EventRegistration from "./components/EventRegistration";
import MyRegistrations from "./components/MyRegistrations";
const AdminGraphs = lazy(() => import("./components/AdminGraphs"));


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
      const remaining = reminders.filter(reminder => {
        if (reminder.dueAt > now) return reminder.expiresAt > now;
        if (reminder.expiresAt <= now) return false;

        const message = reminder.type === "registration-open"
          ? `Registrations for ${reminder.eventName} are now open.`
          : `You have ${reminder.eventName} to attend in 30 minutes.`;
        saveNotification(message, User);
        if ("Notification" in window && Notification.permission === "granted") {
          try {
            new Notification("Campus event reminder", { body: message });
          } catch {
            // Keep the in-app notification if browser notifications are unavailable.
          }
        }
        return false;
      });

      if (remaining.length !== reminders.length) {
        localStorage.setItem(remindersKey, JSON.stringify(remaining));
      }
    };

    checkReminders();
    const timer = window.setInterval(checkReminders, 15000);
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
        element={<UserProfile />}>

      </Route>
      <Route path='/admin' element={<Admin />}>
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
