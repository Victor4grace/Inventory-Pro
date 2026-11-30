
import { useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import "./App.css";

function AppContent() {
  const [session, setSession] = useState(() => {
    try {
      const saved = sessionStorage.getItem("inventorypro-session");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  function handleLogin(data) {
    sessionStorage.setItem(
      "inventorypro-session",
      JSON.stringify(data)
    );

    setSession(data);
  }

  function handleLogout() {
    sessionStorage.removeItem("inventorypro-session");
    setSession(null);
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          session ? (
            <Navigate to="/" replace />
          ) : (
            <Login onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="/register"
        element={
          session ? (
            <Navigate to="/" replace />
          ) : (
            <Register onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="/"
        element={
          session ? (
            <Dashboard
              session={session}
              onLogout={handleLogout}
              onSessionUpdate={setSession}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
