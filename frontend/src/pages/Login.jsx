
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  Package,
  Eye,
  EyeOff,
  ArrowUpRight,
  TrendingUp,
  Boxes,
  BarChart3
} from "lucide-react";

const API = import.meta.env.VITE_API_URL;

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${API}/auth/login`, form);
      onLogin(response.data);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to log in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-container">

        <div className="auth-left">
          <div className="auth-brand">
            <span className="brand-icon">
              <Package size={25} />
            </span>
            <span>Inventory<span className="orange">Pro</span></span>
          </div>

          <div className="auth-form-content">
            <div className="auth-heading">
              <span className="auth-eyebrow">WELCOME BACK</span>
              <h1>Good to see you again.</h1>
              <p>Sign in to your account and take control of your business.</p>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-input-group">
                <label htmlFor="email">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="auth-input-group">
                <label htmlFor="password">Password</label>

                <div className="password-field">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <button className="auth-submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign in to your account"}
                {!loading && <ArrowUpRight size={19} />}
              </button>
            </form>

            <p className="auth-footer">
              Don't have an account?{" "}
              <Link to="/register">Create an account</Link>
            </p>
          </div>

          <p className="auth-copyright">
            © {new Date().getFullYear()} InventoryPro. All rights reserved.
          </p>
        </div>

        <div className="auth-right">
          <div className="auth-decoration auth-decoration-one"></div>
          <div className="auth-decoration auth-decoration-two"></div>

          <div className="auth-right-content">
            <span className="auth-tag">SMARTER BUSINESS MANAGEMENT</span>

            <h2>Everything your business needs, in one place.</h2>

            <p>
              Manage your inventory, track sales and understand your
              business performance with ease.
            </p>

            <div className="auth-preview">
              <div className="preview-header">
                <div>
                  <span className="preview-label">BUSINESS OVERVIEW</span>
                  <h3>Your business at a glance</h3>
                </div>
                <span className="preview-icon">
                  <BarChart3 size={21} />
                </span>
              </div>

              <div className="preview-stats">
                <div className="preview-stat">
                  <span className="preview-stat-icon">
                    <Boxes size={18} />
                  </span>
                  <div>
                    <small>Inventory</small>
                    <strong>Management</strong>
                  </div>
                </div>

                <div className="preview-stat">
                  <span className="preview-stat-icon">
                    <TrendingUp size={18} />
                  </span>
                  <div>
                    <small>Business</small>
                    <strong>Performance</strong>
                  </div>
                </div>
              </div>

              <div className="preview-bottom">
                <span>One platform. Total control.</span>
                <Package size={19} />
              </div>
            </div>
          </div>

          <div className="auth-right-footer">
            INVENTORY MANAGEMENT MADE SIMPLE
          </div>
        </div>

      </section>
    </main>
  );
}
