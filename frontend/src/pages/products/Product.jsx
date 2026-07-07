import { useState, useEffect } from "react";
import apiFetch from "../../api/api";
import { useModal } from "../../context/ModalContext";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import MainLayout from "../../components/layout/MainLayout";
import {
  Package,
  Edit2,
  Trash2,
  Plus,
  IndianRupee,
  Percent,
  FileText,
  Hash,
  Layers,
  ToggleLeft,
  ToggleRight,
  AlertCircle,
  Barcode,
  TrendingDown,
  Image,
  X,
  ShoppingBag,
  Search,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Check,
} from "lucide-react";

const EMPTY_FORM = {
  name: "",
  description: "",
  imgUrl: "",
  sku: "",
  productType: "software",
  costPrice: "",
  sellingPrice: "",
  trackInventory: false,
  currentStock: "0",
  minimumStock: "0",
  unitType: "",
  hsnSacCode: "",
  gstPercent: "0",
  discountPercent: "0",
  isActive: true,
};

const SectionHeading = ({ label }) => (
  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2 mt-4 md:col-span-2">
    {label}
  </p>
);

const FieldError = ({ field, errors }) =>
  errors[field] ? (
    <p className="text-[11px] font-bold text-[var(--danger)] mt-1.5 flex items-center gap-1">
      <AlertCircle size={12} /> {errors[field][0]}
    </p>
  ) : null;

const Product = () => {
  const { confirm } = useModal();
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [errors, setErrors] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const fetchProducts = async () => {
    try {
      const res = await apiFetch("/api/products");
      const result = await res.json();
      setProducts(result.data || []);
    } catch (err) {
      console.error("Failed to fetch products", err);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProducts();
  }, []);

  const set = (field) => (e) => {
    const value =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `/api/products/${editingId}` : "/api/products";

    try {
      const res = await apiFetch(url, {
        method,
        body: JSON.stringify({
          ...formData,
          costPrice: Number(formData.costPrice),
          sellingPrice: Number(formData.sellingPrice),
          gstPercent: Number(formData.gstPercent),
          discountPercent: Number(formData.discountPercent),
          currentStock: Number(formData.currentStock),
          minimumStock: Number(formData.minimumStock),
          isActive: formData.isActive,
        }),
        headers: { "Content-Type": "application/json" },
      });

      const result = await res.json();

      if (!res.ok) {
        // Handle Zod field errors from ApiResponse
        if (result.errors) {
          setErrors(result.errors);
        }
        return;
      }

      setFormData(EMPTY_FORM);
      setEditingId(null);
      setIsFormVisible(false);
      await fetchProducts();
    } catch (err) {
      console.error("Failed to save product", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!(await confirm("Are you sure you want to delete this product?")))
      return;
    try {
      await apiFetch(`/api/products/${id}`, { method: "DELETE" });
      await fetchProducts();
    } catch (err) {
      console.error("Failed to delete product", err);
    }
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    setFormData({
      name: p.name || "",
      description: p.description || "",
      imgUrl: p.imgUrl || "",
      sku: p.sku || "",
      productType: p.productType || "software",
      costPrice: p.costPrice ?? "",
      sellingPrice: p.sellingPrice ?? "",
      trackInventory: p.trackInventory ?? false,
      currentStock: p.currentStock ?? "0",
      minimumStock: p.minimumStock ?? "0",
      unitType: p.unitType || "",
      hsnSacCode: p.hsnSacCode || "",
      gstPercent: p.gstPercent ?? "0",
      discountPercent: p.discountPercent ?? "0",
      isActive: p.isActive ?? true,
    });
    setErrors({});
    setIsFormVisible(true);
  };

  const openForm = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setErrors({});
    setIsFormVisible(true);
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Reset current page when query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const totalPages = Math.ceil(filteredProducts.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, filteredProducts.length);
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  return (
    <MainLayout>
      <div className="w-full mb-12 mt-4 font-['DM_Sans',sans-serif]">
        <div className="max-w-[1200px] mx-auto space-y-6">
          {/* ── Page Header ── */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[var(--info-bg)] flex items-center justify-center shrink-0">
                <Package size={24} className="text-[var(--info)]" />
              </div>
              <div>
                <h1 className="text-[20px] font-bold text-[var(--text-primary)] leading-tight">
                  Products
                </h1>
                <p className="text-[13px] text-[var(--text-secondary)] mt-1">
                  Manage your product catalog and pricing
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[var(--success-bg)] border border-[var(--success)]/20 rounded-lg">
                <ShieldCheck size={16} className="text-[var(--success)]" />
                <span className="text-[12px] font-bold text-[var(--success)]">
                  In-Stock Tracking
                </span>
              </div>

              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                icon={<Search size={16} />}
                width="w-64"
                height="h-10"
                className="rounded-xl border-[var(--border)] focus-within:border-[var(--primary)]"
              />

              <Button
                text="Add Product"
                icon={<Plus size={16} />}
                iconPosition="left"
                height="h-[40px]"
                width="w-auto"
                className="px-5 bg-[var(--info)] hover:bg-[var(--info)]/90 text-white rounded-lg shadow-sm"
                onClick={openForm}
              />
            </div>
          </div>

          {/* ── Statistics Sub-header ── */}
          <div className="bg-[var(--surface)] border border-[var(--border-light)] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 flex-wrap">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-4 border-r border-[var(--border-light)] pr-6">
                <div className="w-12 h-12 rounded-full bg-[var(--info-bg)]/50 flex items-center justify-center shrink-0">
                  <ShoppingBag size={24} className="text-[var(--info)]" />
                </div>
                <div>
                  <p className="text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1">
                    Total Products
                  </p>
                  <p className="text-[28px] font-bold text-[var(--text-primary)] leading-none mb-1">
                    {products.length}
                  </p>
                  <p className="text-[12px] text-[var(--text-secondary)]">
                    Across catalog
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--info-bg)] flex items-center justify-center shrink-0">
                  <Package size={20} className="text-[var(--info)]" />
                </div>
                <span className="text-[13px] font-medium text-[var(--text-secondary)]">
                  Showing {filteredProducts.length} of {products.length}{" "}
                  products
                </span>
              </div>
            </div>
          </div>

          <div className="w-full relative">
            {/* ── Form Modal ─────────────────────────────────────────────── */}
            {isFormVisible && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 sm:p-6"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setIsFormVisible(false);
                }}
              >
                <div className="bg-[var(--surface)] rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden font-['DM_Sans',sans-serif]">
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
                            {editingId ? "Update Product" : "Add New Product"}
                          </h3>
                          <p className="text-[11px] text-blue-300 mt-0.5">
                            {editingId
                              ? "Edit the details below and save"
                              : "Fill in the product details"}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        onClick={() => setIsFormVisible(false)}
                        icon={<X size={16} />}
                        width="w-8"
                        height="h-8"
                        variant="ghost"
                        className="bg-white/[0.08] hover:bg-white/[0.16] text-slate-300 hover:text-white rounded-xl active:scale-95 border-0"
                      />
                    </div>
                  </div>

                  {/* Form */}
                  <form
                    onSubmit={handleSubmit}
                    className="px-7 py-6 space-y-4 overflow-y-auto max-h-[65vh]"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Basic Info */}
                      <SectionHeading label="Basic info" />

                      <div className="md:col-span-2">
                        <Input
                          name="name"
                          label="Product Name *"
                          placeholder="e.g. Premium Plan"
                          value={formData.name}
                          onChange={set("name")}
                          icon={<Package size={18} />}
                          required
                          height="h-11"
                          className=" border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                        />
                        <FieldError field="name" errors={errors} />
                      </div>

                      <div className="md:col-span-2">
                        <Input
                          name="description"
                          label="Description"
                          placeholder="Brief description..."
                          value={formData.description}
                          onChange={set("description")}
                          icon={<FileText size={18} />}
                          height="h-11"
                          className=" border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                        />
                        <FieldError field="description" errors={errors} />
                      </div>

                      <div className="md:col-span-2">
                        <Input
                          name="imgUrl"
                          label="Image URL"
                          placeholder="https://example.com/image.png"
                          value={formData.imgUrl}
                          onChange={set("imgUrl")}
                          icon={<Image size={18} />}
                          height="h-11"
                          className=" border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                        />
                        <FieldError field="imgUrl" errors={errors} />
                      </div>

                      <div>
                        <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                          Product Type *
                        </label>
                        <div className="flex gap-2">
                          {["software", "hardware"].map((type) => (
                            <Button
                              key={type}
                              type="button"
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  productType: type,
                                }))
                              }
                              text={type}
                              width="w-full"
                              height="h-11"
                              variant={
                                formData.productType === type
                                  ? "primary"
                                  : "secondary"
                              }
                              className="flex-1 py-2.5 text-[13px] font-semibold capitalize transition-all"
                            />
                          ))}
                        </div>
                        <FieldError field="productType" errors={errors} />
                      </div>

                      <div>
                        <Input
                          name="sku"
                          label="SKU"
                          placeholder="e.g. PRD-001"
                          value={formData.sku}
                          onChange={set("sku")}
                          icon={<Barcode size={18} />}
                          height="h-11"
                          className=" border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                        />
                        <FieldError field="sku" errors={errors} />
                      </div>

                      <div className="md:col-span-2">
                        <Input
                          name="unitType"
                          label="Unit Type *"
                          placeholder="e.g. piece, license, kg"
                          value={formData.unitType}
                          onChange={set("unitType")}
                          icon={<Layers size={18} />}
                          required
                          height="h-11"
                          className=" border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                        />
                        <FieldError field="unitType" errors={errors} />
                      </div>

                      {/* Pricing */}
                      <SectionHeading label="Pricing" />

                      <div>
                        <Input
                          name="costPrice"
                          label="Cost Price *"
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          value={formData.costPrice}
                          onChange={set("costPrice")}
                          icon={<IndianRupee size={18} />}
                          required
                          height="h-11"
                          className=" border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                        />
                        <FieldError field="costPrice" errors={errors} />
                      </div>
                      <div>
                        <Input
                          name="sellingPrice"
                          label="Selling Price *"
                          type="number"
                          min="0.01"
                          step="0.01"
                          placeholder="0.00"
                          value={formData.sellingPrice}
                          onChange={set("sellingPrice")}
                          icon={<IndianRupee size={18} />}
                          required
                          height="h-11"
                          className=" border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                        />
                        <FieldError field="sellingPrice" errors={errors} />
                      </div>

                      <div>
                        <Input
                          name="gstPercent"
                          label="GST (%)"
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          placeholder="18"
                          value={formData.gstPercent}
                          onChange={set("gstPercent")}
                          icon={<Percent size={18} />}
                          height="h-11"
                          className=" border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                        />
                        <FieldError field="gstPercent" errors={errors} />
                      </div>
                      <div>
                        <Input
                          name="discountPercent"
                          label="Discount (%)"
                          type="number"
                          min="0"
                          max="100"
                          step="0.01"
                          placeholder="0"
                          value={formData.discountPercent}
                          onChange={set("discountPercent")}
                          icon={<TrendingDown size={18} />}
                          height="h-11"
                          className=" border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                        />
                        <FieldError field="discountPercent" errors={errors} />
                      </div>

                      {/* Tax */}
                      <SectionHeading label="Tax & compliance" />

                      <div className="md:col-span-2">
                        <Input
                          name="hsnSacCode"
                          label="HSN / SAC Code"
                          placeholder="e.g. 998314"
                          value={formData.hsnSacCode}
                          onChange={set("hsnSacCode")}
                          icon={<Hash size={18} />}
                          height="h-11"
                          className=" border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                        />
                        <FieldError field="hsnSacCode" errors={errors} />
                      </div>

                      {/* Inventory */}
                      <SectionHeading label="Inventory" />

                      <div className="md:col-span-2 flex items-center justify-between p-4 rounded-xl border border-[var(--border-light)] bg-[var(--surface-secondary)] mt-2">
                        <div>
                          <p className="text-[13px] font-bold text-[var(--text-primary)]">
                            Track Inventory
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                            Enable stock level tracking
                          </p>
                        </div>
                        <Button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              trackInventory: !prev.trackInventory,
                            }))
                          }
                          icon={
                            formData.trackInventory ? (
                              <ToggleRight
                                size={36}
                                className="text-[var(--primary)]"
                              />
                            ) : (
                              <ToggleLeft
                                size={36}
                                className="text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                              />
                            )
                          }
                          variant="ghost"
                          width="w-auto"
                          height="h-auto"
                          className="p-0 border-0 bg-transparent active:scale-100"
                        />
                      </div>

                      {formData.trackInventory && (
                        <div className="md:col-span-2 grid grid-cols-2 gap-3 animate-in slide-in-from-top-2 fade-in duration-200">
                          <div>
                            <Input
                              name="currentStock"
                              label="Current Stock"
                              type="number"
                              min="0"
                              step="1"
                              placeholder="0"
                              value={formData.currentStock}
                              onChange={set("currentStock")}
                              icon={<Package size={18} />}
                              height="h-11"
                              className=" border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                            />
                            <FieldError field="currentStock" errors={errors} />
                          </div>
                          <div>
                            <Input
                              name="minimumStock"
                              label="Minimum Stock"
                              type="number"
                              min="0"
                              step="1"
                              placeholder="0"
                              value={formData.minimumStock}
                              onChange={set("minimumStock")}
                              icon={<AlertCircle size={18} />}
                              height="h-11"
                              className=" border-slate-100 bg-slate-50 focus-within:border-[var(--primary)] focus-within:ring-[var(--primary)]/10"
                            />
                            <FieldError field="minimumStock" errors={errors} />
                          </div>
                        </div>
                      )}

                      <div className="md:col-span-2 flex items-center justify-between p-4 rounded-xl border border-[var(--border-light)] bg-[var(--surface-secondary)] mt-2">
                        <div>
                          <p className="text-[13px] font-bold text-[var(--text-primary)]">
                            Active Product
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                            Inactive products won't show in invoices and
                            quotations
                          </p>
                        </div>
                        <Button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              isActive: !prev.isActive,
                            }))
                          }
                          icon={
                            formData.isActive ? (
                              <ToggleRight
                                size={36}
                                className="text-[var(--primary)]"
                              />
                            ) : (
                              <ToggleLeft
                                size={36}
                                className="text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                              />
                            )
                          }
                          variant="ghost"
                          width="w-auto"
                          height="h-auto"
                          className="p-0 border-0 bg-transparent active:scale-100"
                        />
                      </div>
                    </div>

                    {/* Modal Footer */}
                    <div className="pt-4 mt-6 border-t border-[var(--border-light)] flex justify-end gap-2.5">
                      <Button
                        type="button"
                        text="Cancel"
                        variant="danger"
                        icon={<X size={16} />}
                        iconPosition="left"
                        height="h-[40px]"
                        width="w-auto"
                        className="px-5 rounded-xl text-[13px] font-semibold"
                        onClick={() => setIsFormVisible(false)}
                      />
                      <Button
                        type="submit"
                        text={editingId ? "Save Changes" : "Create Record"}
                        icon={<Check size={16} />}
                        iconPosition="left"
                        height="h-[40px]"
                        width="w-auto"
                        className="px-6 rounded-xl text-[13px] font-semibold bg-[var(--info)] hover:bg-[var(--info)]/90 text-white border-0"
                        loading={loading}
                      />
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* ── Product List ─────────────────────────────────────── */}
            <div className="w-full">
              <div className="bg-[var(--surface)] rounded-2xl shadow-sm border border-[var(--border-light)] overflow-hidden">
                {products.length === 0 ? (
                  <div className="p-12 text-center flex flex-col items-center justify-center">
                    <div className="w-14 h-14 bg-[var(--surface-secondary)] rounded-2xl flex items-center justify-center mb-4">
                      <Package className="text-[var(--text-muted)]" size={24} />
                    </div>
                    <h3 className="text-[15px] font-bold text-[var(--text-primary)] mb-1">
                      No products found
                    </h3>
                    <p className="text-[12px] text-[var(--text-muted)] mb-6 max-w-sm">
                      You haven't added any products yet. Click the button above
                      to create your first product.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[var(--surface-secondary)] border-b border-[var(--border-light)] text-[var(--text-muted)] text-[11px] font-bold uppercase tracking-wider">
                          <th className="p-4 pl-6">Product</th>
                          <th className="p-4">Type</th>
                          <th className="p-4">Cost</th>
                          <th className="p-4">Selling</th>
                          <th className="p-4">GST</th>
                          <th className="p-4">HSN/SAC</th>
                          <th className="p-4 pr-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-light)]">
                        {paginatedProducts.map((p) => (
                          <tr
                            key={p.id}
                            className="hover:bg-[var(--primary-soft)]/50 transition-colors duration-150 group bg-[var(--surface)]"
                          >
                            <td className="p-4 pl-6 py-5">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-[var(--info-bg)] flex items-center justify-center flex-shrink-0 overflow-hidden border border-[var(--border-light)]">
                                  {p.imgUrl ? (
                                    <img
                                      src={p.imgUrl}
                                      alt={p.name}
                                      className="w-full h-full object-contain p-1"
                                    />
                                  ) : (
                                    <Package
                                      size={20}
                                      className="text-[var(--info)]"
                                    />
                                  )}
                                </div>
                                <div>
                                  <div className="font-bold text-[14px] text-[var(--text-primary)]">
                                    {p.name}
                                  </div>
                                  {p.sku && (
                                    <div className="text-[12px] font-medium text-[var(--text-muted)] mt-0.5">
                                      SKU: {p.sku}
                                    </div>
                                  )}
                                  {!p.isActive && (
                                    <span className="inline-block mt-1 px-2 py-0.5 bg-[var(--danger-bg)] text-[var(--danger)] text-[10px] font-bold rounded-full tracking-wide">
                                      INACTIVE
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <span
                                className={`px-3 py-1 rounded-full text-[11px] font-bold capitalize
                                ${
                                  p.productType === "software"
                                    ? "bg-[var(--info-bg)] text-[var(--info)]"
                                    : "bg-[#FFF2E5] text-[#F97316]"
                                }`}
                              >
                                {p.productType}
                              </span>
                            </td>
                            <td className="p-4 text-[13px] font-medium text-[var(--text-secondary)]">
                              ₹{Number(p.costPrice).toFixed(2)}
                            </td>
                            <td className="p-4 text-[14px] font-bold text-[var(--text-primary)]">
                              ₹{Number(p.sellingPrice).toFixed(2)}
                            </td>
                            <td className="p-4 text-[13px] text-[var(--text-secondary)]">
                              {p.gstPercent
                                ? `${Number(p.gstPercent).toFixed(2)}%`
                                : "-"}
                            </td>
                            <td className="p-4 text-[var(--text-secondary)] text-[13px]">
                              {p.hsnSacCode || "-"}
                            </td>
                            <td className="p-4 pr-6 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  onClick={() => handleEdit(p)}
                                  icon={<Edit2 size={14} />}
                                  width="w-8"
                                  height="h-8"
                                  variant="ghost"
                                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] rounded-lg border border-[var(--border-light)]"
                                />
                                <Button
                                  onClick={() => handleDelete(p.id)}
                                  icon={<Trash2 size={14} />}
                                  width="w-8"
                                  height="h-8"
                                  variant="ghost"
                                  className="text-[var(--danger)] hover:text-[var(--danger)] hover:bg-[var(--danger-bg)] rounded-lg border border-[var(--danger-bg)] hover:border-[var(--danger)]"
                                />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Table Footer / Pagination */}
                    <div className="px-6 py-4 border-t border-[var(--border-light)] flex items-center justify-between flex-wrap gap-4">
                      <div className="flex items-center gap-4 text-[13px] text-[var(--text-secondary)]">
                        <div className="relative flex items-center">
                          <select
                            value={rowsPerPage}
                            onChange={(e) => {
                              setRowsPerPage(Number(e.target.value));
                              setCurrentPage(1);
                            }}
                            className="appearance-none pr-8 pl-3 py-1.5 border border-[var(--border-light)] rounded-lg bg-[var(--surface)] font-bold text-[var(--text-primary)] outline-none text-[13px] cursor-pointer"
                          >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                          </select>
                          <ChevronDown
                            size={14}
                            className="text-[var(--text-muted)] absolute right-2.5 pointer-events-none"
                          />
                        </div>
                        <span>
                          Showing {filteredProducts.length === 0 ? 0 : startIndex + 1} to {endIndex} of{" "}
                          {filteredProducts.length} entries
                        </span>
                      </div>

                      {totalPages > 1 && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="w-8 h-8 rounded-lg border border-[var(--border-light)] flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-secondary)] disabled:opacity-50 disabled:pointer-events-none transition-colors"
                          >
                            <ChevronLeft size={16} />
                          </button>
                          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button
                              key={page}
                              onClick={() => setCurrentPage(page)}
                              className={`w-8 h-8 rounded-lg font-bold text-[13px] flex items-center justify-center transition-colors ${
                                currentPage === page
                                  ? "bg-[var(--info)] text-white shadow-sm"
                                  : "border border-[var(--border-light)] text-[var(--text-muted)] hover:bg-[var(--surface-secondary)]"
                              }`}
                            >
                              {page}
                            </button>
                          ))}
                          <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            className="w-8 h-8 rounded-lg border border-[var(--border-light)] flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-secondary)] disabled:opacity-50 disabled:pointer-events-none transition-colors"
                          >
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Product;
