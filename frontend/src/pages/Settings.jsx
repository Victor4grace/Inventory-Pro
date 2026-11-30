
import { useEffect, useState } from "react";

import {
  Store,
  UserRound,
  Mail,
  ShieldCheck,
  Save,
  CheckCircle,
  AlertCircle
} from "lucide-react";

import api from "../api/api";

export default function Settings({ session, onSessionUpdate }) {
  const [form, setForm] = useState({
    name: "",
    shopName: "",
    email: "",
    role: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(function () {
    async function loadSettings() {
      try {
        setError("");

        const response = await api.get("/settings");

        setForm({
          name: response.data.name || "",
          shopName: response.data.shopName || "",
          email: response.data.email || "",
          role: response.data.role || ""
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load account settings."
        );
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(function (previous) {
      return {
        ...previous,
        [name]: value
      };
    });

    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.put("/settings", {
        name: form.name,
        shopName: form.shopName
      });

      setForm(function (previous) {
        return {
          ...previous,
          name: response.data.user.name,
          shopName: response.data.user.shopName
        };
      });

      // Keep the current browser session in sync.
      const updatedSession = {
        ...session,
        user: {
          ...session.user,
          name: response.data.user.name,
          shopName: response.data.user.shopName
        }
      };

      sessionStorage.setItem(
        "inventorypro-session",
        JSON.stringify(updatedSession)
      );

      if (onSessionUpdate) {
        onSessionUpdate(updatedSession);
      }

      setSuccess("Your settings have been saved successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save settings."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="settings-page">
      <div className="products-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and business information.</p>
        </div>
      </div>

      {loading ? (
        <p>Loading settings...</p>
      ) : (
        <form onSubmit={handleSubmit} className="settings-form">
          {error && (
            <div className="settings-message error">
              <AlertCircle size={19} />
              {error}
            </div>
          )}

          {success && (
            <div className="settings-message success">
              <CheckCircle size={19} />
              {success}
            </div>
          )}

          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">
                <Store size={22} />
              </div>

              <div>
                <h3>Shop Information</h3>
                <p>Manage your business details.</p>
              </div>
            </div>

            <div className="settings-field">
              <label htmlFor="shopName">Shop Name</label>

              <input
                id="shopName"
                name="shopName"
                value={form.shopName}
                onChange={handleChange}
                placeholder="Enter your shop name"
                maxLength={100}
                required
              />
            </div>
          </section>

          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-icon">
                <UserRound size={22} />
              </div>

              <div>
                <h3>Account Information</h3>
                <p>Manage your personal account details.</p>
              </div>
            </div>

            <div className="settings-field">
              <label htmlFor="name">Full Name</label>

              <input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                maxLength={100}
                required
              />
            </div>

            <div className="settings-field">
              <label htmlFor="email">
                <Mail size={15} />
                Email Address
              </label>

              <input
                id="email"
                value={form.email}
                disabled
              />

              <small>
                Email changes are not available yet.
              </small>
            </div>

            <div className="settings-field">
              <label htmlFor="role">
                <ShieldCheck size={15} />
                Account Role
              </label>

              <input
                id="role"
                value={form.role}
                disabled
              />
            </div>
          </section>

          <div className="settings-actions">
            <button
              type="submit"
              className="product-primary-btn"
              disabled={saving}
            >
              <Save size={18} />
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
