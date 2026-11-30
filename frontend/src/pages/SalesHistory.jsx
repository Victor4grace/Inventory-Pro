
import { useEffect, useState } from "react";
import {
  Receipt,
  Eye,
  Printer,
  X,
  Search,
  RefreshCw
} from "lucide-react";

import api from "../api/api";

export default function SalesHistory() {
  const [sales, setSales] = useState([]);
  const [selectedSale, setSelectedSale] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function formatMoney(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN"
    }).format(amount);
  }

  function formatDate(date) {
    return new Date(date).toLocaleString("en-NG", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  }

  async function loadSales() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/sales");
      setSales(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load sales history."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    loadSales();
  }, []);

  const filteredSales = sales.filter(function (sale) {
    const keyword = search.toLowerCase();

    return (
      sale._id.toLowerCase().includes(keyword) ||
      sale.paymentMethod.toLowerCase().includes(keyword) ||
      sale.items.some(function (item) {
        return item.name.toLowerCase().includes(keyword);
      })
    );
  });

  function printReceipt(sale) {
    setSelectedSale(sale);

    // Allow React to render the selected receipt before printing.
    // The print button in the receipt dialog handles printing.
  }

  return (
    <div className="sales-page">
      <div className="products-heading">
        <div>
          <h1>Sales History</h1>
          <p>View completed transactions and print receipts.</p>
        </div>

        <button
          className="sales-refresh"
          onClick={loadSales}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="products-summary">
        <div>
          <span>Total Transactions</span>
          <strong>{sales.length}</strong>
        </div>

        <div>
          <span>Total Revenue</span>
          <strong>
            {formatMoney(
              sales.reduce(function (sum, sale) {
                return sum + sale.total;
              }, 0)
            )}
          </strong>
        </div>

        <div>
          <span>Items Sold</span>
          <strong>
            {sales.reduce(function (sum, sale) {
              return sum + sale.items.reduce(function (count, item) {
                return count + item.quantity;
              }, 0);
            }, 0)}
          </strong>
        </div>
      </div>

      <div className="products-panel">
        <div className="products-toolbar">
          <h3>All Transactions</h3>

          <div className="product-search">
            <Search size={18} />
            <input
              placeholder="Search transactions..."
              value={search}
              onChange={function (event) {
                setSearch(event.target.value);
              }}
            />
          </div>
        </div>

        {error && <p className="product-error">{error}</p>}

        {loading ? (
          <p>Loading sales...</p>
        ) : filteredSales.length === 0 ? (
          <div className="products-empty">
            <Receipt size={38} />
            <h3>No transactions found</h3>
            <p>Completed sales will appear here.</p>
          </div>
        ) : (
          <div className="products-table-wrap">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Payment</th>
                  <th>Total</th>
                  <th>Receipt</th>
                </tr>
              </thead>

              <tbody>
                {filteredSales.map(function (sale) {
                  const itemCount = sale.items.reduce(
                    function (sum, item) {
                      return sum + item.quantity;
                    },
                    0
                  );

                  return (
                    <tr key={sale._id}>
                      <td className="product-name">
                        #{sale._id.slice(-8).toUpperCase()}
                      </td>

                      <td>{formatDate(sale.createdAt)}</td>
                      <td>{itemCount}</td>

                      <td className="sales-payment">
                        {sale.paymentMethod}
                      </td>

                      <td>{formatMoney(sale.total)}</td>

                      <td>
                        <button
                          className="sales-view-btn"
                          onClick={function () {
                            setSelectedSale(sale);
                          }}
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedSale && (
        <div className="product-modal-overlay">
          <div
            className="product-modal receipt-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="receipt-title"
          >
            <div className="receipt-controls">
              <h3>Transaction Receipt</h3>

              <button
                aria-label="Close receipt"
                onClick={function () {
                  setSelectedSale(null);
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="receipt-paper">
              <div className="receipt-heading">
                <h2 id="receipt-title">InventoryPro</h2>
                <p>Sales Receipt</p>
              </div>

              <div className="receipt-info">
                <p>
                  <strong>Receipt:</strong>{" "}
                  #{selectedSale._id.slice(-8).toUpperCase()}
                </p>

                <p>
                  <strong>Date:</strong>{" "}
                  {formatDate(selectedSale.createdAt)}
                </p>

                <p>
                  <strong>Payment:</strong>{" "}
                  {selectedSale.paymentMethod.toUpperCase()}
                </p>
              </div>

              <table className="receipt-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Total</th>
                  </tr>
                </thead>

                <tbody>
                  {selectedSale.items.map(function (item, index) {
                    return (
                      <tr key={`${item.product}-${index}`}>
                        <td>{item.name}</td>
                        <td>{item.quantity}</td>
                        <td>{formatMoney(item.price)}</td>
                        <td>{formatMoney(item.subtotal)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="receipt-total">
                <span>GRAND TOTAL</span>
                <strong>{formatMoney(selectedSale.total)}</strong>
              </div>

              <p className="receipt-thanks">
                Thank you for your purchase!
              </p>
            </div>

            <button
              className="product-primary-btn receipt-print"
              onClick={function () {
                window.print();
              }}
            >
              <Printer size={18} />
              Print Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
