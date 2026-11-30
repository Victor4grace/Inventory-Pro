
import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X, Package } from "lucide-react";
import api from "../api/api";

const emptyForm = {
  name: "",
  sku: "",
  category: "",
  price: "",
  quantity: ""
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(function (previous) {
      return { ...previous, [name]: value };
    });
  }

  function openAddForm() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setShowForm(true);
  }

  function openEditForm(product) {
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: String(product.price),
      quantity: String(product.quantity)
    });

    setEditingId(product._id);
    setError("");
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const data = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      quantity: Number(form.quantity)
    };

    if (
      !data.name ||
      !data.sku ||
      !data.category ||
      form.price.trim() === "" ||
      form.quantity.trim() === "" ||
      !Number.isFinite(data.price) ||
      data.price < 0 ||
      !Number.isSafeInteger(data.quantity) ||
      data.quantity < 0
    ) {
      setError("Please enter valid product details.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await api.put(`/products/${editingId}`, data);
      } else {
        await api.post("/products", data);
      }

      await loadProducts();

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${product.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      await api.delete(`/products/${product._id}`);
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete product.");
    }
  }

  const filteredProducts = products.filter(function (product) {
    const keyword = search.toLowerCase();

    return (
      product.name.toLowerCase().includes(keyword) ||
      product.sku.toLowerCase().includes(keyword) ||
      product.category.toLowerCase().includes(keyword)
    );
  });

  function formatMoney(amount) {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 2
    }).format(amount);
  }

  return (
    <div className="products-page">
      <div className="products-heading">
        <div>
          <h1>Products</h1>
          <p>Manage your shop inventory.</p>
        </div>

        <button className="product-primary-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add Product
        </button>
      </div>

      <div className="products-summary">
        <div>
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>

        <div>
          <span>Total Stock</span>
          <strong>
            {products.reduce(function (total, product) {
              return total + product.quantity;
            }, 0)}
          </strong>
        </div>

        <div>
          <span>Low Stock</span>
          <strong>
            {products.filter(function (product) {
              return product.quantity < 10;
            }).length}
          </strong>
        </div>
      </div>

      <div className="products-panel">
        <div className="products-toolbar">
          <h3>All Products</h3>

          <div className="product-search">
            <Search size={18} />
            <input
              value={search}
              onChange={function (event) {
                setSearch(event.target.value);
              }}
              placeholder="Search products..."
            />
          </div>
        </div>

        {error && <p className="product-error">{error}</p>}

        {loading ? (
          <p className="products-empty">Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <div className="products-empty">
            <Package size={38} />
            <h3>No products found</h3>
            <p>Add your first product or try another search.</p>
          </div>
        ) : (
          <div className="products-table-wrap">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map(function (product) {
                  return (
                    <tr key={product._id}>
                      <td className="product-name">{product.name}</td>
                      <td>{product.sku}</td>
                      <td>{product.category}</td>
                      <td>{formatMoney(product.price)}</td>
                      <td>{product.quantity}</td>
                      <td>
                        <span
                          className={
                            product.quantity === 0
                              ? "stock-badge out"
                              : product.quantity < 10
                              ? "stock-badge low"
                              : "stock-badge good"
                          }
                        >
                          {product.quantity === 0
                            ? "Out of stock"
                            : product.quantity < 10
                            ? "Low stock"
                            : "In stock"}
                        </span>
                      </td>

                      <td>
                        <div className="product-actions">
                          <button
                            aria-label={`Edit ${product.name}`}
                            onClick={function () {
                              openEditForm(product);
                            }}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            className="delete-btn"
                            aria-label={`Delete ${product.name}`}
                            onClick={function () {
                              handleDelete(product);
                            }}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="product-modal-overlay">
          <div
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-form-title"
          >
            <div className="product-modal-header">
              <h2 id="product-form-title">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>

              <button
                aria-label="Close form"
                onClick={function () {
                  setShowForm(false);
                  setError("");
                }}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Product Name
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Golden Penny Spaghetti"
                  required
                />
              </label>

              <label>
                SKU
                <input
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  placeholder="e.g. GP001"
                  required
                />
              </label>

              <label>
                Category
                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  placeholder="e.g. Groceries"
                  required
                />
              </label>

              <div className="product-form-row">
                <label>
                  Price (₦)
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Quantity
                  <input
                    name="quantity"
                    type="number"
                    min="0"
                    step="1"
                    value={form.quantity}
                    onChange={handleChange}
                    required
                  />
                </label>
              </div>

              {error && <p className="product-error">{error}</p>}

              <button
                className="product-primary-btn product-save-btn"
                disabled={saving}
                type="submit"
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Save Changes"
                  : "Add Product"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
