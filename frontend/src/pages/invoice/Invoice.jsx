import { useEffect, useState } from "react";
import apiFetch from "../../api/api";
import {
  Search,
  ShoppingCart,
  X,
  Plus,
  Minus,
  Package,
  Tag,
  Percent,
  CheckCircle2,
  Receipt,
  Trash2,
  Banknote,
  CreditCard,
  ShieldCheck,
  User,
  Edit2,
  UserPlus,
  Download,
} from "lucide-react";
import { PDFGenerator } from "../../utils/invoiceGenerator";
import MainLayout from "../../components/layout/MainLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { useAuth } from "../../context/AuthContext";
import { useModal } from "../../context/ModalContext";
import AddCustomerModal from "../../components/customers/AddCustomerModal";

const AVATAR_PALETTES = [
  "bg-violet-100 text-violet-700",
  "bg-blue-100 text-blue-700",
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
  "bg-teal-100 text-teal-700",
  "bg-fuchsia-100 text-fuchsia-700",
];
const getAvatar = (name = "") =>
  AVATAR_PALETTES[name.charCodeAt(0) % AVATAR_PALETTES.length];

/* ─── ProductCard ─────────────────────────────────────────────── */
const ProductCard = ({ product, onClick, isSelected }) => (
  <div
    onClick={() => onClick(product)}
    className={`
      relative bg-[var(--surface)] rounded-2xl border-2 cursor-pointer overflow-hidden
      transition-all duration-200 flex flex-col
      hover:shadow-[0_4px_20px_rgba(37,99,235,0.12)] hover:-translate-y-0.5
      ${isSelected ? "border-[var(--info)] shadow-[0_4px_20px_rgba(37,99,235,0.15)]" : "border-[var(--border-light)]"}
    `}
  >
    {/* Product Image Area */}
    <div className="bg-[var(--surface-secondary)] flex items-center justify-center h-44 rounded-t-2xl overflow-hidden">
      {product.imgUrl ? (
        <img
          src={product.imgUrl}
          alt={product.name}
          className="w-full h-full object-contain p-4"
        />
      ) : (
        <div className="flex flex-col items-center gap-2 text-[var(--text-muted)]">
          <Package size={40} />
        </div>
      )}
      {/* Category icon badge */}
      <div className="absolute top-3 left-3 w-8 h-8 rounded-xl bg-[var(--surface)] shadow-sm flex items-center justify-center border border-[var(--border-light)]">
        <Package size={15} className="text-[var(--info)]" />
      </div>
    </div>

    {/* Card Body */}
    <div className="p-4 flex flex-col flex-1">
      <h3 className="text-[15px] font-bold text-[var(--text-primary)] mb-1 leading-snug">
        {product.name}
      </h3>
      <p className="text-[12px] text-[var(--text-muted)] leading-relaxed flex-1">
        {product.description}
      </p>

      <div className="flex items-center justify-between mt-3 mb-3">
        <p className="text-[11px] text-[var(--text-muted)]">
          Included GST ({product.gstPercent}%)
        </p>
        {product.trackInventory && (
          <p
            className={`text-[11px] font-semibold ${product.currentStock <= product.minimumStock ? "text-[var(--danger)]" : "text-[var(--text-secondary)]"}`}
          >
            Stock: {product.currentStock}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-[17px] font-bold text-[var(--text-primary)]">
          ₹
          {Number(product.sellingPrice).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
          })}
        </span>
        <Button
          onClick={(e) => {
            e.stopPropagation();
            onClick(product);
          }}
          text="Add"
          icon={<span className="text-base leading-none">→</span>}
          iconPosition="right"
          width="w-auto"
          height="h-9"
          className="px-4 text-[13px] font-bold shadow-sm border-0 active:scale-95 bg-[var(--info)] hover:bg-[var(--info)]/90 text-white rounded-xl"
        />
      </div>
    </div>
  </div>
);

/* ─── CartItem ────────────────────────────────────────────────── */
const CartItem = ({ item, index, onQtyChange, onRemove, onEdit }) => (
  <div className="flex items-center gap-3 py-4 border-b border-[var(--border-light)] last:border-0">
    {/* Thumbnail */}
    <div className="w-14 h-14 rounded-xl bg-[var(--surface-secondary)] flex items-center justify-center flex-shrink-0 overflow-hidden">
      {item.imgUrl ? (
        <img
          src={item.imgUrl}
          alt={item.name}
          className="w-full h-full object-contain p-1"
        />
      ) : (
        <Package size={22} className="text-[var(--text-muted)]" />
      )}
    </div>

    {/* Info */}
    <div className="flex-1 min-w-0">
      <p className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
        {item.name}
      </p>
      <p className="text-[12px] font-bold text-[var(--text-primary)] mt-0.5">
        ₹
        {(item.finalPrice * item.quantity).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
        })}
      </p>

      {/* Qty Controls */}
      <div className="flex items-center gap-2 mt-2">
        <Button
          onClick={() => onQtyChange(item, -1)}
          icon={<Minus size={12} />}
          variant="ghost"
          width="w-6"
          height="h-6"
          className="rounded-full border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--primary-soft)] p-0"
        />
        <span className="text-[13px] font-semibold text-[var(--text-primary)] min-w-[16px] text-center">
          {item.quantity}
        </span>
        <Button
          onClick={() => onQtyChange(item, 1)}
          icon={<Plus size={12} />}
          variant="ghost"
          width="w-6"
          height="h-6"
          className="rounded-full border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--primary-soft)] p-0"
        />
      </div>
    </div>

    {/* Actions */}
    <div className="flex items-center gap-1.5 flex-shrink-0">
      <Button
        onClick={() => onEdit(item, index)}
        icon={<Edit2 size={13} />}
        variant="ghost"
        width="w-7"
        height="h-7"
        className="rounded-lg text-[var(--text-muted)] hover:text-[var(--info)] hover:bg-[var(--info-bg)] p-0"
      />
      <Button
        onClick={() => onRemove(item)}
        icon={<Trash2 size={13} />}
        variant="ghost"
        width="w-7"
        height="h-7"
        className="rounded-lg text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-bg)] p-0"
      />
    </div>
  </div>
);

/* ─── AddProductModal ─────────────────────────────────────────── */
const AddProductModal = ({ product, onClose, onAdd, isEditing = false }) => {
  const [form, setForm] = useState({
    price: product.sellingPrice,
    discount: product.discountPercent !== undefined ? product.discountPercent : 0,
    quantity: product.quantity || 1,
  });

  const finalPrice =
    Number(form.price) -
    (Number(form.price) * Number(form.discount || 0)) / 100;
  const lineTotal = finalPrice * form.quantity;

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[var(--surface)] rounded-2xl w-full max-w-[400px] overflow-hidden shadow-2xl">
        {/* Modal Banner */}
        <div className="bg-[var(--primary)] px-7 py-6 relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/[0.04]" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/[0.08] flex items-center justify-center shrink-0">
                <Package size={18} className="text-blue-300" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white leading-tight">
                  {product.name}
                </h3>
                <p className="text-[11px] text-blue-300 mt-0.5">
                  {isEditing ? "Modify item quantity, price, and discounts" : "Configure item quantity and discounts"}
                </p>
              </div>
            </div>
            <Button
              onClick={onClose}
              icon={<X size={16} />}
              width="w-8"
              height="h-8"
              variant="ghost"
              className="bg-white/[0.08] hover:bg-white/[0.16] text-slate-300 hover:text-white rounded-xl active:scale-95 border-0"
            />
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Price */}
          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              <Tag size={12} /> Unit Price (₹)
            </label>
            <Input
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              height="h-11"
              className="rounded-xl border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10 text-[var(--text-secondary)]"
            />
          </div>

          {/* Discount */}
          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              <Percent size={12} /> Discount (%)
            </label>
            <Input
              value={form.discount}
              onChange={(e) => setForm({ ...form, discount: e.target.value })}
              height="h-11"
              className="rounded-xl border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10 text-[var(--text-secondary)]"
            />
          </div>

          {/* Quantity */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Quantity
            </label>
            <div className="flex items-center bg-slate-50 rounded-xl border border-slate-100 overflow-hidden">
              <Button
                onClick={() =>
                  setForm({ ...form, quantity: Math.max(1, form.quantity - 1) })
                }
                icon={<Minus size={16} />}
                width="w-12"
                height="h-12"
                variant="ghost"
                className="text-[var(--text-muted)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] border-0 rounded-none"
              />
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm({ ...form, quantity: val === "" ? "" : Math.max(1, parseInt(val) || 1) });
                }}
                onBlur={() => {
                  if (form.quantity === "" || form.quantity < 1) {
                    setForm({ ...form, quantity: 1 });
                  }
                }}
                onFocus={(e) => e.target.select()}
                className="flex-1 text-center text-[22px] font-extrabold text-[var(--text-primary)] bg-transparent border-0 outline-none w-16"
              />
              <Button
                onClick={() =>
                  setForm({ ...form, quantity: form.quantity + 1 })
                }
                icon={<Plus size={16} />}
                width="w-12"
                height="h-12"
                variant="ghost"
                className="text-[var(--text-muted)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] border-0 rounded-none"
              />
            </div>
          </div>

          {/* Line Total */}
          <div className="bg-[var(--info-bg)] border border-[var(--info-bg)]/30 rounded-xl px-4 py-3 flex justify-between items-center">
            <span className="text-[12px] text-[var(--text-secondary)] font-medium">Line Total</span>
            <span className="text-base font-bold text-[var(--info)]">
              ₹{lineTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </span>
          </div>

          {/* Add Button */}
          <Button
            onClick={() => onAdd(form)}
            text={isEditing ? "Update Order" : "Add to Order"}
            icon={<ShoppingCart size={17} />}
            iconPosition="left"
            width="w-full"
            height="h-12"
            className="bg-[var(--info)] hover:bg-[var(--info)]/90 text-white rounded-xl text-[15px] border-0"
          />
        </div>
      </div>
    </div>
  );
};

/* ─── Main Component ──────────────────────────────────────────── */
const Invoice = () => {
  const { alert } = useModal();
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const { currentUser } = useAuth();
  const [cart, setCart] = useState([]);
  const [modalProduct, setModalProduct] = useState(null);
  const [editingCartIndex, setEditingCartIndex] = useState(null);
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [transactionId, setTransactionId] = useState("");
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

  const [activeTab, setActiveTab] = useState("create");
  const [invoices, setInvoices] = useState([]);
  const [loadingInvoices, setLoadingInvoices] = useState(false);

  const fetchInvoices = async () => {
    try {
      setLoadingInvoices(true);
      const res = await apiFetch("/api/invoices", { method: "GET" });
      const data = await res.json();
      setInvoices(data?.data || []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoadingInvoices(false);
    }
  };

  useEffect(() => {
    if (activeTab === "history") {
      fetchInvoices();
    }
  }, [activeTab]);

  const fetchProducts = async () => {
    try {
      const res = await apiFetch("/api/products", { method: "GET" });
      const data = await res.json();
      setProducts((data?.data || []).filter(p => p.isActive !== false));
    } catch (err) {
      console.log(err);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await apiFetch("/api/customers", { method: "GET" });
      const data = await res.json();
      setCustomers(data.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProducts();
    fetchCustomers();
  }, []);

  const filteredCustomers = customers.filter((c) => {
    if (!currentUser) return false;
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search);
    if (currentUser.id === c.createdBy) return matchSearch;
    else return c.phone.includes(search);
  });

  const openProduct = async (product) => {
    if (!selectedCustomer) {
      await alert("Select customer first");
      return;
    }
    setModalProduct(product);
    setEditingCartIndex(null);
  };

  const openEditProduct = (item, index) => {
    setModalProduct(item);
    setEditingCartIndex(index);
  };

  const handleAddToCart = (form) => {
    const unitPrice = Number(form.price);
    const discount = Number(form.discount);
    const finalPrice = unitPrice - (unitPrice * discount) / 100;
    const item = {
      ...modalProduct,
      sellingPrice: unitPrice,
      discountPercent: discount,
      finalPrice,
      quantity: Number(form.quantity),
    };
    if (editingCartIndex !== null) {
      setCart((prev) =>
        prev.map((c, idx) => (idx === editingCartIndex ? item : c))
      );
    } else {
      setCart((prev) => [...prev, item]);
    }
    setModalProduct(null);
    setEditingCartIndex(null);
  };

  const handleQtyChange = (item, delta) => {
    setCart((prev) =>
      prev.map((c) =>
        c.id === item.id && c.finalPrice === item.finalPrice
          ? { ...c, quantity: Math.max(1, c.quantity + delta) }
          : c,
      ),
    );
  };

  const handleRemove = (item) => {
    setCart((prev) =>
      prev.filter(
        (c) => !(c.id === item.id && c.finalPrice === item.finalPrice),
      ),
    );
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + item.finalPrice * item.quantity,
    0,
  );
  const gst = cart.reduce(
    (sum, item) =>
      sum + (item.finalPrice * item.quantity * Number(item.gstPercent)) / 100,
    0,
  );
  const total = subtotal + gst;

  const generateInvoice = async () => {
    if (!selectedCustomer) {
      await alert("Select customer first");
      return;
    }
    if (cart.length === 0) {
      await alert("Cart empty");
      return;
    }
    if (paymentMode === "Online" && !transactionId) {
      await alert("Transaction ID required");
      return;
    }

    const payload = {
      customerId: selectedCustomer.id,
      invoiceDate: new Date().toISOString().split("T")[0],
      status: "draft",
      taxAmmount: Number(gst.toFixed(2)),
      discount: cart.reduce(
        (sum, item) =>
          sum +
          (Number(item.sellingPrice) * Number(item.discountPercent)) / 100,
        0,
      ),
      total: Number(total.toFixed(2)),
      items: cart.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        sellingPrice: Number(item.sellingPrice),
        gstPercent: Number(item.gstPercent),
        discount: Number(item.discountPercent),
        lineTotal: Number((item.finalPrice * item.quantity).toFixed(2)),
      })),
      payment: {
        amount: Number(total.toFixed(2)),
        paymentDate: new Date().toISOString().split("T")[0],
        method: paymentMode === "Cash" ? "cash" : "upi",
        transactionId: paymentMode === "Online" ? transactionId : null,
        notes: "Paid in full",
      },
    };

    try {
      const res = await apiFetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (res.ok) {
        const invoiceId = result.data.invoice.id;
        await alert("Invoice generated");
        await PDFGenerator(invoiceId, apiFetch);
        setCart([]);
        setTransactionId("");
      } else {
        await alert(result.message);
      }
    } catch (err) {
      console.log(err);
      await alert("Server error");
    }
  };

  return (
    <MainLayout>
      <div className="w-full mb-12 mt-4 font-['DM_Sans',sans-serif]">
        <div className="max-w-[1200px] mx-auto space-y-6">
          {/* ── Page Header ── */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--info-bg)] flex items-center justify-center shrink-0">
                <Receipt size={24} className="text-[var(--info)]" />
              </div>
              <div>
                <h1 className="text-[20px] font-bold text-[var(--text-primary)] leading-tight">
                  {activeTab === "create" ? "Create Invoice" : "Invoice History"}
                </h1>
                <p className="text-[13px] text-[var(--text-secondary)] mt-1">
                  {activeTab === "create"
                    ? "Generate professional invoices and process payments"
                    : "View past invoices and re-download generated PDFs"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[var(--success-bg)] border border-[var(--success)]/20 rounded-lg">
                <ShieldCheck size={16} className="text-[var(--success)]" />
                <span className="text-[12px] font-bold text-[var(--success)]">Secure Transactions</span>
              </div>
            </div>
          </div>

          {/* Tab Selection */}
          <div className="flex gap-2 border-b border-[var(--border-light)] pb-px">
            <button
              onClick={() => setActiveTab("create")}
              className={`px-6 py-2.5 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === "create"
                  ? "border-[var(--primary)] text-[var(--primary)]"
                  : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Create Invoice
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`px-6 py-2.5 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === "history"
                  ? "border-[var(--primary)] text-[var(--primary)]"
                  : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Invoice History
            </button>
          </div>

          {activeTab === "create" ? (
            /* Main Grid */
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
            {/* ── Left Panel ── */}
            <div className="space-y-6">
              {/* Customer Selection Card */}
              <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-6 relative shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--info-bg)] flex items-center justify-center shrink-0">
                      <User size={18} className="text-[var(--info)]" />
                    </div>
                    <div>
                      <h2 className="text-[15px] font-bold text-[var(--text-primary)] leading-tight">
                        Customer
                      </h2>
                      <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                        Search and select customer from your portfolio
                      </p>
                    </div>
                  </div>
                  <Button
                    text="New Customer"
                    icon={<UserPlus size={14} />}
                    iconPosition="left"
                    height="h-8"
                    width="w-auto"
                    className="px-3 bg-[var(--info)] hover:bg-[var(--info)]/90 text-white rounded-lg shadow-sm text-xs font-semibold"
                    onClick={() => setIsCustomerModalOpen(true)}
                  />
                </div>

                {/* Search Input Container */}
                <div className="relative">
                  <Input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setSelectedCustomer(null);
                      setShowDropdown(true);
                    }}
                    onFocus={() => setShowDropdown(true)}
                    placeholder="Search by name or phone number…"
                    icon={<Search size={16} />}
                    height="h-11"
                    className="rounded-xl border-[var(--border-light)] bg-[var(--surface-secondary)] focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10 pr-10"
                  />
                  {search && (
                    <button
                      onClick={() => {
                        setSearch("");
                        setSelectedCustomer(null);
                      }}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-secondary)] border-0 bg-transparent cursor-pointer z-10"
                    >
                      <X size={15} />
                    </button>
                  )}

                  {/* Dropdown */}
                  {showDropdown &&
                    search &&
                    !selectedCustomer &&
                    filteredCustomers.length > 0 && (
                      <div className="absolute left-0 right-0 top-[calc(100%+6px)] bg-[var(--surface)] border border-[var(--border-light)] rounded-xl z-20 overflow-hidden shadow-lg max-h-60 overflow-y-auto">
                        {filteredCustomers.map((c) => {
                          const avatar = getAvatar(c.name);
                          return (
                            <div
                              key={c.id}
                              onClick={() => {
                                setSelectedCustomer(c);
                                setSearch(c.name);
                                setShowDropdown(false);
                              }}
                              className="flex items-center gap-3 px-4 py-3 cursor-pointer border-b border-[var(--border-light)] last:border-0 hover:bg-[var(--primary-soft)] transition-colors"
                            >
                              <div className={`w-9 h-9 rounded-full ${avatar} flex items-center justify-center flex-shrink-0 font-bold text-[12px]`}>
                                {c.name.slice(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <p className="m-0 text-sm font-semibold text-[var(--text-primary)]">
                                  {c.name}
                                </p>
                                <p className="m-0 text-[12px] text-[var(--text-secondary)]">
                                  {c.phone}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                </div>

                {/* Selected Customer Row */}
                {selectedCustomer && (
                  <div className="flex items-center gap-3 mt-4 p-3 bg-[var(--surface-secondary)] rounded-xl border border-[var(--border-light)]">
                    <CheckCircle2
                      size={18}
                      className="text-[var(--success)] flex-shrink-0"
                    />
                    <div className={`w-9 h-9 rounded-full ${getAvatar(selectedCustomer.name)} flex items-center justify-center flex-shrink-0 font-bold text-[12px]`}>
                      {selectedCustomer.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="m-0 text-sm font-bold text-[var(--text-primary)]">
                        {selectedCustomer.name}
                      </p>
                      <p className="m-0 text-[12px] text-[var(--text-secondary)] mt-0.5">
                        {selectedCustomer.phone}
                      </p>
                    </div>
                    <Button
                      onClick={() => {
                        setSelectedCustomer(null);
                        setSearch("");
                      }}
                      icon={<X size={15} />}
                      variant="ghost"
                      width="w-auto"
                      height="h-auto"
                      className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] border-0 p-0"
                    />
                  </div>
                )}
              </div>

              {/* Products Card */}
              <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--info-bg)] flex items-center justify-center shrink-0">
                      <Package size={18} className="text-[var(--info)]" />
                    </div>
                    <div>
                      <h2 className="text-[15px] font-bold text-[var(--text-primary)] leading-tight">
                        Products
                      </h2>
                      <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                        Select and configure items for the invoice
                      </p>
                    </div>
                  </div>
                  <span className="text-[12px] font-bold text-[var(--info)] bg-[var(--info-bg)] px-3 py-1.5 rounded-lg border border-[var(--info)]/10">
                    {products.length} Items Available
                  </span>
                </div>

                <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onClick={openProduct}
                      isSelected={cart.some((c) => c.id === product.id)}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* ── Right Panel: Cart ── */}
            <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl shadow-sm overflow-hidden sticky top-5">
              {/* Header */}
              <div className="px-5 py-4 border-b border-[var(--border-light)]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--info-bg)] flex items-center justify-center shrink-0">
                    <ShoppingCart size={18} className="text-[var(--info)]" />
                  </div>
                  <div>
                    <h2 className="text-[15px] font-bold text-[var(--text-primary)] leading-tight">
                      Order Summary
                    </h2>
                    {cart.length > 0 && (
                      <p className="text-[12px] text-[var(--text-secondary)] mt-0.5 m-0 font-medium">
                        {cart.length} item{cart.length > 1 ? "s" : ""} added
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Cart Items */}
              <div className="px-5">
                {cart.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="w-14 h-14 rounded-2xl bg-[var(--surface-secondary)] flex items-center justify-center mx-auto mb-3 border border-[var(--border-light)]">
                      <ShoppingCart size={24} className="text-[var(--text-muted)]" />
                    </div>
                    <p className="text-[13px] text-[var(--text-secondary)] font-semibold m-0">
                      No items selected
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1">
                      Choose products from the list to begin
                    </p>
                  </div>
                ) : (
                  cart.map((item, i) => (
                    <CartItem
                      key={i}
                      item={item}
                      index={i}
                      onQtyChange={handleQtyChange}
                      onRemove={handleRemove}
                      onEdit={openEditProduct}
                    />
                  ))
                )}
              </div>

              {/* Totals + Actions */}
              <div className="px-5 pb-5 pt-2">
                {/* Subtotal / GST */}
                <div className="py-2 border-t border-[var(--border-light)]">
                  <div className="flex justify-between py-1.5">
                    <span className="text-[13px] text-[var(--text-secondary)] font-medium">Subtotal</span>
                    <span className="text-[13px] font-bold text-[var(--text-primary)]">
                      ₹
                      {subtotal.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-[13px] text-[var(--text-secondary)] font-medium">
                      GST ({cart[0]?.gstPercent || 0}%)
                    </span>
                    <span className="text-[13px] font-bold text-[var(--text-primary)]">
                      ₹
                      {gst.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </div>

                {/* Total Banner */}
                <div className="bg-[var(--info-bg)] border border-[var(--info)]/10 rounded-2xl p-4 my-3 relative overflow-hidden">
                  <div className="absolute -right-6 -top-6 w-16 h-16 rounded-full bg-[var(--info)]/[0.04]" />
                  <p className="text-[12px] font-bold text-[var(--info)] m-0 mb-1 uppercase tracking-wider">
                    Total Payable
                  </p>
                  <p className="text-[26px] font-extrabold text-[var(--info)] m-0 leading-none">
                    ₹
                    {total.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-1.5 m-0 font-medium">
                    Inclusive of all taxes
                  </p>
                </div>

                {/* Payment Toggle */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <Button
                    onClick={() => setPaymentMode("Cash")}
                    text="Cash"
                    icon={<Banknote size={15} />}
                    iconPosition="left"
                    width="w-full"
                    height="h-11"
                    variant={paymentMode === "Cash" ? "primary" : "ghost"}
                    className={`
                       border text-[13px] font-bold transition-all rounded-xl
                      ${
                        paymentMode === "Cash"
                          ? "bg-[var(--info)] border-[var(--info)] text-white hover:bg-[var(--info)]/90 shadow-sm"
                          : "bg-[var(--surface)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--info)] hover:text-[var(--info)] hover:bg-[var(--info-bg)]"
                      }
                    `}
                  />
                  <Button
                    onClick={() => setPaymentMode("Online")}
                    text="Online"
                    icon={<CreditCard size={15} />}
                    iconPosition="left"
                    variant={paymentMode === "Online" ? "primary" : "ghost"}
                    width="w-full"
                    height="h-11"
                    className={`
                       border text-[13px] font-bold transition-all rounded-xl
                      ${
                        paymentMode === "Online"
                          ? "bg-[var(--info)] border-[var(--info)] text-white hover:bg-[var(--info)]/90 shadow-sm"
                          : "bg-[var(--surface)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--info)] hover:text-[var(--info)] hover:bg-[var(--info-bg)]"
                      }
                    `}
                  />
                </div>

                {/* Transaction ID */}
                {paymentMode === "Online" && (
                  <Input
                    placeholder="Transaction ID"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    height="h-11"
                    className="rounded-xl border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10 text-[var(--text-secondary)] mb-3"
                  />
                )}

                {/* Generate Invoice Button */}
                <Button
                  onClick={generateInvoice}
                  disabled={cart.length === 0}
                  text="Generate Invoice"
                  icon={<Receipt size={18} />}
                  iconPosition="left"
                  width="w-full"
                  height="h-[52px]"
                  className={`
                   text-[15px] font-bold transition-all border-0 rounded-xl
                    ${
                      cart.length === 0
                        ? "bg-slate-100 text-slate-400 cursor-not-allowed shadow-none"
                        : "bg-[var(--info)] hover:bg-[var(--info)]/90 text-white cursor-pointer shadow-md hover:shadow-lg active:scale-95"
                    }
                  `}
                />
              </div>
            </div>
          </div>
          ) : (
            /* Invoice History Tab */
            <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-[16px] font-bold text-[var(--text-primary)]">Past Invoices</h2>
                  <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
                    Click download to retrieve the official PDF invoice again.
                  </p>
                </div>
              </div>

              {loadingInvoices ? (
                <div className="py-12 flex justify-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)]" />
                </div>
              ) : invoices.length === 0 ? (
                <div className="py-12 text-center text-[var(--text-muted)]">
                  No invoices found in your system.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-light)] text-[var(--text-muted)] text-[11px] font-bold uppercase tracking-wider">
                        <th className="py-3 px-4">Invoice #</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Invoice Date</th>
                        <th className="py-3 px-4">Due Date</th>
                        <th className="py-3 px-4">Total Amount</th>
                        <th className="py-3 px-4">Payment Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="text-[13px]">
                      {invoices.map((inv) => (
                        <tr key={inv.id} className="border-b border-[var(--border-light)] last:border-0 hover:bg-[var(--surface-secondary)]/30 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-[var(--text-primary)]">{inv.invoiceNumber}</td>
                          <td className="py-3.5 px-4 text-[var(--text-secondary)] font-semibold">{inv.customerName || "N/A"}</td>
                          <td className="py-3.5 px-4 text-[var(--text-secondary)] font-medium">
                            {inv.invoiceDate ? new Date(inv.invoiceDate).toLocaleDateString() : "N/A"}
                          </td>
                          <td className="py-3.5 px-4 text-[var(--text-secondary)] font-medium">
                            {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "N/A"}
                          </td>
                          <td className="py-3.5 px-4 font-bold text-[var(--text-primary)]">
                            ₹{Number(inv.total).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                              inv.status === "paid"
                                ? "text-green-700 bg-green-50 border-green-200"
                                : inv.status === "partially_paid"
                                ? "text-blue-700 bg-blue-50 border-blue-200"
                                : "text-amber-700 bg-amber-50 border-amber-200"
                            }`}>
                              {inv.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <Button
                              onClick={() => PDFGenerator(inv.id, apiFetch)}
                              text="Download PDF"
                              icon={<Download size={13} />}
                              iconPosition="left"
                              height="h-8"
                              width="w-auto"
                              className="px-3 bg-[var(--info)] hover:bg-[var(--info)]/90 text-white text-[11px] font-bold rounded-lg shadow-sm border-0 inline-flex items-center gap-1.5"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Add Product Modal ── */}
      {modalProduct && (
        <AddProductModal
          product={modalProduct}
          onClose={() => {
            setModalProduct(null);
            setEditingCartIndex(null);
          }}
          onAdd={handleAddToCart}
          isEditing={editingCartIndex !== null}
        />
      )}
      {/* ── Add Customer Modal ── */}
      <AddCustomerModal
        isOpen={isCustomerModalOpen}
        onClose={() => setIsCustomerModalOpen(false)}
        onSuccess={(newCustomer) => {
          setCustomers((prev) => [newCustomer, ...prev]);
          setSelectedCustomer(newCustomer);
          setSearch(newCustomer.name);
          setShowDropdown(false);
        }}
      />
    </MainLayout>
  );
};

export default Invoice;
