
import { useEffect, useState } from "react";

import {
  Package,
  Boxes,
  ShoppingCart,
  Banknote,
  RefreshCw,
  Bell,
  Plus,
  AlertTriangle
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";

import Products from "./Products";
import POS from "./POS";
import SalesHistory from "./SalesHistory";
import Reports from "./Reports";
import Settings from "./Settings";

import api from "../api/api";

export default function Dashboard({
  session,
  onLogout,
  onSessionUpdate
}) {
  const [activePage, setActivePage] = useState("Dashboard");

  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH PRODUCTS AND SALES FROM MONGODB
  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [productsResponse, salesResponse] = await Promise.all([
        api.get("/products"),
        api.get("/sales")
      ]);

      setProducts(productsResponse.data);
      setSales(salesResponse.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    if (activePage === "Dashboard") {
      loadDashboard();
    }
  }, [activePage]);

  // INVENTORY STATISTICS
  const totalProducts = products.length;

  const totalStock = products.reduce(function (total, product) {
    return total + product.quantity;
  }, 0);

  const lowStockProducts = products.filter(function (product) {
    return product.quantity < 10;
  });

  // TODAY'S SALES STATISTICS
  const today = new Date();

  const todaysSales = sales.filter(function (sale) {
    const date = new Date(sale.createdAt);

    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  });

  const todaysRevenue = todaysSales.reduce(function (sum, sale) {
    return sum + sale.total;
  }, 0);

  function formatMoney(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN"
    }).format(amount);
  }

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        onLogout={onLogout}
      />

      <main className="dashboard-main">
        {activePage === "Products" ? (
          <Products />
        ) : activePage === "Point of Sale" ? (
          <POS />
        ) : activePage === "Sales History" ? (
          <SalesHistory />
        ) : activePage === "Reports" ? (
          <Reports />
        ) : activePage === "Settings" ? (
          <Settings
            session={session}
            onSessionUpdate={onSessionUpdate}
          />
        ) : activePage === "Dashboard" ? (
          <>
            <header className="dashboard-header">
              <div>
                <h1>Dashboard</h1>
                <p>Here's what's happening in your shop today.</p>
              </div>

              <div className="header-actions">
                <button
                  className="icon-button"
                  aria-label="Refresh dashboard"
                  title="Refresh dashboard"
                  onClick={loadDashboard}
                >
                  <RefreshCw size={20} />
                </button>

                <div className="profile-avatar">
                  {session.user.name.charAt(0).toUpperCase()}
                </div>
              </div>
            </header>

            <section className="welcome-banner">
              <div>
                <p>WELCOME BACK 👋</p>
                <h2>{session.user.name}</h2>
                <span>{session.user.shopName}</span>
              </div>

              <div className="welcome-icon">
                <Boxes size={58} />
              </div>
            </section>

            {error && <p className="product-error">{error}</p>}

            {loading ? (
              <p>Loading dashboard statistics...</p>
            ) : (
              <>
                <section className="stats-grid">
                  <StatCard
                    title="Total Products"
                    value={totalProducts}
                    description="Products in your inventory"
                    icon={Package}
                    color="orange"
                  />

                  <StatCard
                    title="Total Stock"
                    value={totalStock}
                    description="Units currently available"
                    icon={Boxes}
                    color="blue"
                  />

                  <StatCard
                    title="Today's Sales"
                    value={todaysSales.length}
                    description="Transactions completed today"
                    icon={ShoppingCart}
                    color="green"
                  />

                  <StatCard
                    title="Today's Revenue"
                    value={formatMoney(todaysRevenue)}
                    description="Revenue generated today"
                    icon={Banknote}
                    color="purple"
                  />
                </section>

                <section className="dashboard-content">
                  <div className="content-panel">
                    <div className="panel-heading">
                      <h3>Low Stock Alerts</h3>
                      <p>
                        Products with fewer than 10 units remaining.
                      </p>
                    </div>

                    {lowStockProducts.length === 0 ? (
                      <div className="empty-state">
                        <Package size={36} />
                        <h3>Stock levels look good</h3>
                        <p>No low-stock products detected.</p>
                      </div>
                    ) : (
                      <div className="low-stock-list">
                        {lowStockProducts.map(function (product) {
                          return (
                            <div
                              className="low-stock-item"
                              key={product._id}
                            >
                              <div className="low-stock-product">
                                <AlertTriangle size={19} />

                                <div>
                                  <strong>{product.name}</strong>
                                  <p>SKU: {product.sku}</p>
                                </div>
                              </div>

                              <span
                                className={
                                  product.quantity === 0
                                    ? "stock-badge out"
                                    : "stock-badge low"
                                }
                              >
                                {product.quantity === 0
                                  ? "Out of stock"
                                  : `${product.quantity} left`}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="content-panel quick-actions">
                    <h3>Quick Actions</h3>

                    <button
                      onClick={function () {
                        setActivePage("Products");
                      }}
                    >
                      <Plus size={19} />
                      Manage Products
                    </button>

                    <button
                      onClick={function () {
                        setActivePage("Point of Sale");
                      }}
                    >
                      <ShoppingCart size={19} />
                      Make a Sale
                    </button>

                    <div className="stock-notice">
                      <Bell size={21} />

                      <div>
                        <strong>Inventory Notifications</strong>
                        <p>
                          {lowStockProducts.length} products need
                          stock attention.
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              </>
            )}

            <footer className="dashboard-footer">
              InventoryPro © 2026 · Manage your business smarter.
            </footer>
          </>
        ) : (
          <div className="products-page">
            <h1>{activePage}</h1>
            <p>This section is coming soon.</p>
          </div>
        )}
      </main>
    </div>
  );
}
