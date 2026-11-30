
import { useEffect, useState } from "react";

import {
  Banknote,
  ShoppingCart,
  Package,
  AlertTriangle,
  RefreshCw,
  TrendingUp
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import api from "../api/api";

export default function Reports() {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function formatMoney(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN"
    }).format(amount);
  }

  async function loadReports() {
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
        "Unable to load reports."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    loadReports();
  }, []);

  // OVERALL STATISTICS

  const totalRevenue = sales.reduce(function (sum, sale) {
    return sum + sale.total;
  }, 0);

  const totalTransactions = sales.length;

  const totalItemsSold = sales.reduce(function (sum, sale) {
    return (
      sum +
      sale.items.reduce(function (count, item) {
        return count + item.quantity;
      }, 0)
    );
  }, 0);

  const lowStock = products.filter(function (product) {
    return product.quantity > 0 && product.quantity < 10;
  });

  const outOfStock = products.filter(function (product) {
    return product.quantity === 0;
  });

  // LAST SEVEN DAYS REVENUE

  const chartData = [];

  for (let i = 6; i >= 0; i--) {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - i);

    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);

    const dailyRevenue = sales.reduce(function (sum, sale) {
      const saleDate = new Date(sale.createdAt);

      if (saleDate >= day && saleDate < nextDay) {
        return sum + sale.total;
      }

      return sum;
    }, 0);

    chartData.push({
      date: day.toLocaleDateString("en-NG", {
        weekday: "short",
        day: "numeric"
      }),
      revenue: dailyRevenue
    });
  }

  // BEST-SELLING PRODUCTS

  const productSales = {};

  sales.forEach(function (sale) {
    sale.items.forEach(function (item) {
      const id = String(item.product);

      if (!productSales[id]) {
        productSales[id] = {
          id,
          name: item.name,
          sku: item.sku,
          quantity: 0,
          revenue: 0
        };
      }

      productSales[id].quantity += item.quantity;
      productSales[id].revenue += item.subtotal;
    });
  });

  const bestSelling = Object.values(productSales)
    .sort(function (a, b) {
      return b.quantity - a.quantity;
    })
    .slice(0, 5);

  return (
    <div className="reports-page">
      <div className="products-heading">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Monitor your sales and inventory performance.</p>
        </div>

        <button
          className="sales-refresh"
          onClick={loadReports}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {error && <p className="product-error">{error}</p>}

      {loading ? (
        <p>Loading reports...</p>
      ) : (
        <>
          <section className="reports-stats">
            <div className="report-stat">
              <div className="report-stat-icon orange">
                <Banknote size={22} />
              </div>
              <span>Total Revenue</span>
              <h2>{formatMoney(totalRevenue)}</h2>
              <p>All recorded transactions</p>
            </div>

            <div className="report-stat">
              <div className="report-stat-icon green">
                <ShoppingCart size={22} />
              </div>
              <span>Total Transactions</span>
              <h2>{totalTransactions}</h2>
              <p>Completed sales</p>
            </div>

            <div className="report-stat">
              <div className="report-stat-icon blue">
                <Package size={22} />
              </div>
              <span>Items Sold</span>
              <h2>{totalItemsSold}</h2>
              <p>Units purchased</p>
            </div>

            <div className="report-stat">
              <div className="report-stat-icon red">
                <AlertTriangle size={22} />
              </div>
              <span>Stock Alerts</span>
              <h2>{lowStock.length + outOfStock.length}</h2>
              <p>Products needing attention</p>
            </div>
          </section>

          <section className="reports-chart-panel">
            <div className="reports-panel-heading">
              <div>
                <h3>
                  <TrendingUp size={19} />
                  Revenue Overview
                </h3>
                <p>Sales revenue over the last seven days</p>
              </div>
            </div>

            <div className="reports-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis
                    tick={{ fontSize: 12 }}
                    tickFormatter={function (value) {
                      return `₦${value.toLocaleString("en-NG")}`;
                    }}
                  />

                  <Tooltip
                    formatter={function (value) {
                      return [formatMoney(value), "Revenue"];
                    }}
                  />

                  <Bar
                    dataKey="revenue"
                    fill="#f47721"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={55}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="reports-bottom">
            <div className="reports-panel">
              <div className="reports-panel-heading">
                <h3>Top 5 Best-Selling Products</h3>
                <p>Ranked by number of units sold</p>
              </div>

              {bestSelling.length === 0 ? (
                <p className="reports-empty">
                  No sales recorded yet.
                </p>
              ) : (
                <div className="reports-best-list">
                  {bestSelling.map(function (item, index) {
                    return (
                      <div
                        className="reports-best-item"
                        key={item.id}
                      >
                        <span className="reports-rank">
                          {index + 1}
                        </span>

                        <div className="reports-best-info">
                          <strong>{item.name}</strong>
                          <p>{item.sku}</p>
                        </div>

                        <div className="reports-best-values">
                          <strong>{item.quantity} sold</strong>
                          <span>{formatMoney(item.revenue)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="reports-panel">
              <div className="reports-panel-heading">
                <h3>Inventory Health</h3>
                <p>Current stock availability</p>
              </div>

              <div className="reports-health-row">
                <span>Healthy Stock</span>
                <strong>
                  {
                    products.filter(function (product) {
                      return product.quantity >= 10;
                    }).length
                  }
                </strong>
              </div>

              <div className="reports-health-row">
                <span>Low Stock</span>
                <strong>{lowStock.length}</strong>
              </div>

              <div className="reports-health-row">
                <span>Out of Stock</span>
                <strong>{outOfStock.length}</strong>
              </div>

              <div className="reports-health-total">
                <span>Total Products</span>
                <strong>{products.length}</strong>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
