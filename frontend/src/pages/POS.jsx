
import { useEffect, useState } from "react";
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Package,
  CheckCircle,
  Printer,
  X
} from "lucide-react";

import api from "../api/api";

export default function POS() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [receipt, setReceipt] = useState(null);

  async function loadProducts() {
    try {
      setError("");
      const response = await api.get("/products");
      setProducts(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(function () {
    loadProducts();
  }, []);

  function addToCart(product) {
    setError("");
    setSuccess("");

    if (product.quantity <= 0) return;

    const existing = cart.find(function (item) {
      return item._id === product._id;
    });

    if (existing) {
      if (existing.cartQuantity >= product.quantity) {
        setError("You cannot add more than the available stock.");
        return;
      }

      setCart(function (previous) {
        return previous.map(function (item) {
          return item._id === product._id
            ? { ...item, cartQuantity: item.cartQuantity + 1 }
            : item;
        });
      });
    } else {
      setCart(function (previous) {
        return [...previous, { ...product, cartQuantity: 1 }];
      });
    }
  }

  function decreaseQuantity(id) {
    setCart(function (previous) {
      return previous
        .map(function (item) {
          if (item._id === id) {
            return { ...item, cartQuantity: item.cartQuantity - 1 };
          }

          return item;
        })
        .filter(function (item) {
          return item.cartQuantity > 0;
        });
    });
  }

  function removeFromCart(id) {
    setCart(function (previous) {
      return previous.filter(function (item) {
        return item._id !== id;
      });
    });
  }

  function formatMoney(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN"
    }).format(amount || 0);
  }

  const filteredProducts = products.filter(function (product) {
    const keyword = search.toLowerCase();

    return (
      product.name.toLowerCase().includes(keyword) ||
      product.sku.toLowerCase().includes(keyword)
    );
  });

  const total = cart.reduce(function (sum, item) {
    return sum + item.price * item.cartQuantity;
  }, 0);

  const totalItems = cart.reduce(function (sum, item) {
    return sum + item.cartQuantity;
  }, 0);

  async function completeSale() {
    if (cart.length === 0 || processing) return;

    const confirmed = window.confirm(
      `Complete this sale for ${formatMoney(total)}?`
    );

    if (!confirmed) return;

    try {
      setProcessing(true);
      setError("");
      setSuccess("");

      // Save the sold items before clearing the cart.
      const soldItems = cart.map(function (item) {
        return {
          _id: item._id,
          name: item.name,
          sku: item.sku,
          price: item.price,
          quantity: item.cartQuantity
        };
      });

      const response = await api.post("/sales", {
        paymentMethod,
        items: cart.map(function (item) {
          return {
            productId: item._id,
            quantity: item.cartQuantity
          };
        })
      });

      const sale = response.data.sale;

      // Create the receipt using the successful sale response.
      setReceipt({
        ...sale,
        items: soldItems,
        total: sale.total ?? total,
        paymentMethod: sale.paymentMethod || paymentMethod,
        createdAt: sale.createdAt || new Date().toISOString(),
        receiptNumber:
          sale.receiptNumber ||
          sale.invoiceNumber ||
          sale._id ||
          Date.now().toString()
      });

      setCart([]);
      setSuccess("Sale completed successfully!");

      await loadProducts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to complete sale. Check sales history before retrying."
      );

      await loadProducts();
    } finally {
      setProcessing(false);
    }
  }

  function printReceipt() {
    window.print();
  }

  return (
    <div className="pos-page">
      <div className="products-heading">
        <div>
          <h1>Point of Sale</h1>
          <p>Select products and complete customer purchases.</p>
        </div>
      </div>

      {error && <p className="product-error">{error}</p>}

      {success && (
        <div className="pos-success">
          <CheckCircle size={19} />
          {success}
        </div>
      )}

      <div className="pos-layout">
        <section className="pos-products">
          <div className="pos-section-header">
            <h3>Available Products</h3>

            <div className="product-search">
              <Search size={18} />
              <input
                placeholder="Search products..."
                value={search}
                onChange={function (event) {
                  setSearch(event.target.value);
                }}
              />
            </div>
          </div>

          {loading ? (
            <p>Loading products...</p>
          ) : (
            <div className="pos-product-grid">
              {filteredProducts.map(function (product) {
                return (
                  <button
                    key={product._id}
                    className="pos-product-card"
                    disabled={product.quantity === 0 || processing}
                    onClick={function () {
                      addToCart(product);
                    }}
                  >
                    <div className="pos-product-icon">
                      <Package size={24} />
                    </div>

                    <strong>{product.name}</strong>
                    <span>{product.sku}</span>
                    <h3>{formatMoney(product.price)}</h3>

                    <small>
                      {product.quantity === 0
                        ? "Out of stock"
                        : `${product.quantity} available`}
                    </small>

                    <div className="pos-add-label">
                      <Plus size={16} />
                      Add to cart
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <section className="pos-cart">
          <div className="pos-cart-heading">
            <h3>
              <ShoppingCart size={20} />
              Current Sale
            </h3>

            <span>{totalItems} items</span>
          </div>

          {cart.length === 0 ? (
            <div className="pos-empty-cart">
              <ShoppingCart size={42} />
              <h3>Your cart is empty</h3>
              <p>Select products to start a sale.</p>
            </div>
          ) : (
            <div className="pos-cart-items">
              {cart.map(function (item) {
                return (
                  <div className="pos-cart-item" key={item._id}>
                    <div className="pos-cart-item-top">
                      <div>
                        <strong>{item.name}</strong>
                        <p>{formatMoney(item.price)} each</p>
                      </div>

                      <button
                        className="pos-remove"
                        disabled={processing}
                        aria-label={`Remove ${item.name}`}
                        onClick={function () {
                          removeFromCart(item._id);
                        }}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="pos-cart-item-bottom">
                      <div className="pos-quantity">
                        <button
                          disabled={processing}
                          onClick={function () {
                            decreaseQuantity(item._id);
                          }}
                        >
                          <Minus size={15} />
                        </button>

                        <span>{item.cartQuantity}</span>

                        <button
                          disabled={
                            processing ||
                            item.cartQuantity >= item.quantity
                          }
                          onClick={function () {
                            addToCart(item);
                          }}
                        >
                          <Plus size={15} />
                        </button>
                      </div>

                      <strong>
                        {formatMoney(item.price * item.cartQuantity)}
                      </strong>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="pos-checkout">
            <div className="pos-total-row">
              <span>Total</span>
              <strong>{formatMoney(total)}</strong>
            </div>

            <label className="pos-payment-label">
              Payment Method
              <select
                className="pos-payment-select"
                value={paymentMethod}
                disabled={processing}
                onChange={function (event) {
                  setPaymentMethod(event.target.value);
                }}
              >
                <option value="cash">Cash</option>
                <option value="transfer">Bank Transfer</option>
                <option value="card">Card</option>
              </select>
            </label>

            <button
              className="product-primary-btn pos-complete"
              disabled={cart.length === 0 || processing}
              onClick={completeSale}
            >
              <CheckCircle size={19} />
              {processing ? "Processing..." : "Complete Sale"}
            </button>
          </div>
        </section>
      </div>

      {/* RECEIPT MODAL */}
      {receipt && (
        <div className="receipt-overlay">
          <div className="receipt-modal">
            <div className="receipt-actions">
              <h3>Sale Receipt</h3>

              <button
                className="receipt-close"
                onClick={function () {
                  setReceipt(null);
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="receipt-paper">
              <div className="receipt-header">
                <h2>VICTOR SHOP</h2>
                <p>Sales Receipt</p>
                <CheckCircle size={35} />
                <h3>Payment Successful</h3>
              </div>

              <div className="receipt-info">
                <div>
                  <span>Receipt No.</span>
                  <strong>
                    {String(receipt.receiptNumber).slice(-12)}
                  </strong>
                </div>

                <div>
                  <span>Date</span>
                  <strong>
                    {new Date(receipt.createdAt).toLocaleString("en-NG")}
                  </strong>
                </div>

                <div>
                  <span>Payment Method</span>
                  <strong>
                    {receipt.paymentMethod.toUpperCase()}
                  </strong>
                </div>
              </div>

              <div className="receipt-items">
                <div className="receipt-table-heading">
                  <span>Item</span>
                  <span>Qty</span>
                  <span>Amount</span>
                </div>

                {receipt.items.map(function (item, index) {
                  return (
                    <div className="receipt-item" key={item._id || index}>
                      <div>
                        <strong>{item.name}</strong>
                        <small>{formatMoney(item.price)} each</small>
                      </div>

                      <span>{item.quantity}</span>

                      <strong>
                        {formatMoney(item.price * item.quantity)}
                      </strong>
                    </div>
                  );
                })}
              </div>

              <div className="receipt-total">
                <span>Total Paid</span>
                <strong>{formatMoney(receipt.total)}</strong>
              </div>

              <div className="receipt-thank-you">
                <p>Thank you for your purchase!</p>
                <small>We appreciate your business.</small>
              </div>
            </div>

            <div className="receipt-buttons">
              <button
                className="receipt-print-btn"
                onClick={printReceipt}
              >
                <Printer size={18} />
                Print Receipt
              </button>

              <button
                className="receipt-done-btn"
                onClick={function () {
                  setReceipt(null);
                }}
              >
                Close Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
