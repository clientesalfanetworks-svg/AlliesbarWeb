import React, { useEffect, useState, useRef } from "react";
import { FaTimes, FaCocktail, FaSearch, FaPlus, FaMinus } from "react-icons/fa";
import type { CreateCocktail, CocktailBottleDto, CocktailSupplyDto, DetailtCocktailBottle, DetailtCocktailSupplies } from "@/core/models/cocktail";
import { CategoryCocktailMenu, CategoryCocktailMenuOptions } from "@/core/models/cocktail";
import type { Status } from "@/core/models/user";
import { useBottleClient } from "@/context/BottleClientContext";
import { useSupplies } from "@/context/SuppliesContext";

interface AddCocktailProps {
  isOpen: boolean;
  onClose: () => void;
  // Accept any because we'll submit FormData (multipart) to backend
  onSubmit: (data: any) => Promise<void> | void;
  cocktail?: Partial<CreateCocktail> & {
    id?: number;
    DetailtCocktailBottle?: DetailtCocktailBottle[];
    DetailtCocktailSupplies?: DetailtCocktailSupplies[];
  } | null;
  isEditing?: boolean;
  isLoading?: boolean;
}

const getInitial = (c?: Partial<CreateCocktail> | null) => ({
  name: c?.name || "",
  price_sale: c?.price_sale?.toString() || "",
  cost: c?.cost?.toString() || "",
  photo: c?.photo || "",
  isAlcoholic: c?.isAlcoholic ?? true,
  category: c?.category || CategoryCocktailMenu.CLASSIC,
  status: (c?.status as Status) ?? ("ACTIVE" as Status),
  id_user: c?.id_user ?? undefined,
});

const AddCocktail: React.FC<AddCocktailProps> = ({
  isOpen,
  onClose,
  onSubmit,
  cocktail,
  isEditing = false,
  isLoading = false,
}) => {
  const [anim, setAnim] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const [form, setForm] = useState(getInitial(cocktail));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  // bottles & supplies selection
  const [availableBottles, setAvailableBottles] = useState<any[]>([]);
  const [bottlesPage, setBottlesPage] = useState(1);
  const [availableSupplies, setAvailableSupplies] = useState<any[]>([]);
  const [suppliesPage, setSuppliesPage] = useState(1);

  const [selectedBottles, setSelectedBottles] = useState<(CocktailBottleDto & { name?: string })[]>([]);
  const [selectedSupplies, setSelectedSupplies] = useState<(CocktailSupplyDto & { name?: string })[]>([]);

  const [bottleSearch, setBottleSearch] = useState("");
  const [supplySearch, setSupplySearch] = useState("");

  const bottleClient = useBottleClient();
  const suppliesContext = useSupplies();

  useEffect(() => {
    if (isOpen) {
      setAnim(true);
      document.body.style.overflow = "hidden";
    } else {
      setAnim(false);
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    setForm(getInitial(cocktail));
    setErrors({});

    // Pre-populate selected bottles and supplies if editing
    if (isEditing && cocktail) {
      // Pre-select bottles
      if (cocktail.DetailtCocktailBottle && cocktail.DetailtCocktailBottle.length > 0) {
        const bottlesList = cocktail.DetailtCocktailBottle.map(item => ({
          id_bottle: item.id_bottle,
          name: item.bottle?.name || `Bottle #${item.id_bottle}`,
          amount_ml: item.amount_ml
        }));
        setSelectedBottles(bottlesList);
      } else {
        setSelectedBottles([]);
      }

      // Pre-select supplies
      if (cocktail.DetailtCocktailSupplies && cocktail.DetailtCocktailSupplies.length > 0) {
        const suppliesList = cocktail.DetailtCocktailSupplies.map(item => ({
          id_supplies: item.id_supplies,
          name: item.supplies?.name || `Supply #${item.id_supplies}`
        }));
        setSelectedSupplies(suppliesList);
      } else {
        setSelectedSupplies([]);
      }
    } else {
      // Reset if not editing
      setSelectedBottles([]);
      setSelectedSupplies([]);
    }
  }, [cocktail, isEditing, isOpen]);

  // load first pages
  useEffect(() => {
    loadBottles(1);
    loadSupplies(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadBottles = async (page = 1) => {
    try {
      const resp = await bottleClient.getPaginatedBottles({ page, limit: 20, isIventory: true});
      setAvailableBottles((prev) => (page === 1 ? resp.items : [...prev, ...resp.items]));
      setBottlesPage(page);
    } catch (err) {
      console.error("Error loading bottles", err);
    }
  };

  const loadSupplies = async (page = 1) => {
    try {
      await suppliesContext.fetchPaginatedSupplies({ page, limit: 20 });
      // suppliesContext stores current list in suppliesContext.supplies
      const items = suppliesContext.supplies || [];
      setAvailableSupplies((prev) => (page === 1 ? items : [...prev, ...items]));
      setSuppliesPage(page);
    } catch (err) {
      console.error("Error loading supplies", err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;
    setForm((p) => ({ ...p, [name]: val }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: "" }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setPhotoFile(f);
  };

  const addBottle = (id: number) => {
    const existing = selectedBottles.find((b) => b.id_bottle === id);
    if (existing) return;
    const b = availableBottles.find((x) => x.id === id) || { id, name: `Bottle ${id}` };
    setSelectedBottles((p) => [...p, { id_bottle: id, name: b.name || b.label || String(id), amount_ml: 30 }]);
  };

  const removeBottle = (id: number) => {
    setSelectedBottles((p) => p.filter((b) => b.id_bottle !== id));
  };

  const updateBottleAmount = (id: number, amount: number) => {
    setSelectedBottles((p) => p.map((b) => (b.id_bottle === id ? { ...b, amount_ml: amount } : b)));
  };

  const addSupply = (id: number) => {
    if (selectedSupplies.find((s) => s.id_supplies === id)) return;
    const s = availableSupplies.find((x) => x.id === id) || { id, name: `Supply ${id}` };
    setSelectedSupplies((p) => [...p, { id_supplies: id, name: s.name || s.label || String(id) }]);
  };

  const removeSupply = (id: number) => {
    setSelectedSupplies((p) => p.filter((s) => s.id_supplies !== id));
  };

  const validate = () => {
    const err: Record<string, string> = {};
    if (!form.name?.trim()) err.name = "Name is required";
    if (!form.price_sale || Number.isNaN(parseFloat(String(form.price_sale)))) err.price_sale = "Valid sale price required";
    if (!form.cost || Number.isNaN(parseFloat(String(form.cost)))) err.cost = "Valid cost required";
    if (!form.category) err.category = "Category is required";
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!validate()) return;

    // build FormData for multipart upload expected by backend
    const fd = new FormData();
    fd.append("name", String(form.name).trim());
    fd.append("price_sale", String(parseFloat(String(form.price_sale))));
    fd.append("cost", String(parseFloat(String(form.cost))));
    fd.append("isAlcoholic", String(Boolean(form.isAlcoholic)));
    fd.append("category", String(form.category));
    fd.append("status", String(form.status));
    if (form.id_user) fd.append("id_user", String(form.id_user));
    if (photoFile) fd.append("photo", photoFile);

    // bottles and supplies: backend expects arrays — send as JSON strings in multipart fields
    if (selectedBottles.length) {
      const bottlesPayload = selectedBottles.map((b) => ({ id_bottle: b.id_bottle, amount_ml: b.amount_ml }));
      fd.append("bottles", JSON.stringify(bottlesPayload));
    }

    if (selectedSupplies.length) {
      const suppliesPayload = selectedSupplies.map((s) => ({ id_supplies: s.id_supplies }));
      fd.append("supplies", JSON.stringify(suppliesPayload));
    }

    await onSubmit(fd);
  };

  const handleClose = () => {
    if (isLoading) return;
    setAnim(false);
    setTimeout(() => onClose(), 150);
  };

  const isBottleSelected = (id: number) => {
    return selectedBottles.some(b => b.id_bottle === id);
  };

  const isSupplySelected = (id: number) => {
    return selectedSupplies.some(s => s.id_supplies === id);
  };

  if (!isOpen && !anim) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4 ${
        anim ? "opacity-100" : "opacity-0"
      } bg-black/50 transition-opacity`}
    >
      <div
        ref={ref}
        className={`w-full max-w-2xl mx-auto my-8 bg-white rounded-lg shadow-xl transform transition-all duration-200 overflow-hidden ${
          anim ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <div className="bg-navy-700 text-white px-6 py-4 rounded-t-lg flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <FaCocktail className="text-2xl" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">{isEditing ? "Edit Cocktail" : "Add New Cocktail"}</h3>
              <p className="text-white/80 text-sm">{isEditing ? "Update cocktail details" : "Provide cocktail information"}</p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            aria-label="Close"
            disabled={isLoading}
          >
            <FaTimes className="text-xl" />
          </button>
        </div>

        <div className="max-h-[calc(100vh-8rem)] overflow-y-auto">
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Basic fields remain the same */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name <span className="text-red-600">*</span></label>
                <input name="name" value={form.name} onChange={handleChange} className={`w-full px-3 py-2 border rounded-md focus:ring-navy-700 focus:border-navy-700 ${errors.name ? "border-red-500" : "border-gray-300"}`} disabled={isLoading} />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category <span className="text-red-600">*</span></label>
                <select name="category" value={form.category} onChange={handleChange} className={`w-full px-3 py-2 border rounded-md ${errors.category ? "border-red-500" : "border-gray-300"}`} disabled={isLoading}>
                  {Object.entries(CategoryCocktailMenuOptions).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price (sale) <span className="text-red-600">*</span></label>
                <input name="price_sale" value={form.price_sale} onChange={handleChange} type="number" step="0.01" className={`w-full px-3 py-2 border rounded-md ${errors.price_sale ? "border-red-500" : "border-gray-300"}`} disabled={isLoading} />
                {errors.price_sale && <p className="mt-1 text-sm text-red-600">{errors.price_sale}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cost <span className="text-red-600">*</span></label>
                <input name="cost" value={form.cost} onChange={handleChange} type="number" step="0.01" className={`w-full px-3 py-2 border rounded-md ${errors.cost ? "border-red-500" : "border-gray-300"}`} disabled={isLoading} />
                {errors.cost && <p className="mt-1 text-sm text-red-600">{errors.cost}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3">
                <input id="isAlcoholic" name="isAlcoholic" type="checkbox" checked={Boolean(form.isAlcoholic)} onChange={handleChange} className="h-4 w-4" disabled={isLoading} />
                <label htmlFor="isAlcoholic" className="text-sm text-gray-700">Is Alcoholic</label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Photo</label>
                <input name="photo" type="file" accept="image/*" onChange={handleFileChange} className="w-full" disabled={isLoading} />
                <p className="text-xs text-gray-500 mt-1">Upload image</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select name="status" value={String(form.status)} onChange={handleChange} className="w-full px-3 py-2 border rounded-md border-gray-300" disabled={isLoading}>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
            </div>

            {/* Bottles selector with improved styling */}
            <div className="bg-gray-50 rounded-lg p-5 shadow-sm">
              <h3 className="text-navy-800 font-medium mb-3 flex items-center">
                <FaCocktail className="mr-2" />
                Bottles Selection
              </h3>
              
              <div className="relative mb-3">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="text-gray-400" />
                </div>
                <input 
                  type="text"
                  value={bottleSearch}
                  onChange={(e) => setBottleSearch(e.target.value)}
                  placeholder="Search bottles..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 bg-white rounded-md focus:ring-navy-700 focus:border-navy-700"
                />
              </div>
              
              <div className="mb-4 bg-white border border-gray-200 rounded-md overflow-hidden">
                <div className="max-h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                  {availableBottles
                    .filter(b => (b.name || b.label || `Bottle #${b.id}`).toLowerCase().includes(bottleSearch.toLowerCase()))
                    .map(b => {
                      const isSelected = isBottleSelected(b.id);
                      return (
                        <div 
                          key={b.id} 
                          className={`flex items-center justify-between p-2.5 cursor-pointer hover:bg-navy-50 border-b border-gray-100 ${
                            isSelected ? 'bg-navy-50/50' : ''
                          }`}
                          onClick={() => !isSelected && addBottle(b.id)}
                        >
                          <div className="font-medium text-gray-700">{b.name || b.label || `Bottle #${b.id}`}</div>
                          <div className="flex items-center justify-center w-6 h-6 rounded-full">
                            {!isSelected ? (
                              <FaPlus className="text-navy-600" />
                            ) : (
                              <FaMinus className="text-red-500" onClick={(e) => {
                                e.stopPropagation();
                                removeBottle(b.id);
                              }} />
                            )}
                          </div>
                        </div>
                      );
                    })
                  }
                </div>
              </div>
              
              <button 
                type="button" 
                onClick={() => loadBottles(bottlesPage + 1)} 
                className="w-full py-2 bg-white border border-gray-200 rounded-md text-sm font-medium text-navy-700 hover:bg-gray-50 transition-colors"
              >
                Load more bottles
              </button>
              
              {selectedBottles.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-medium text-sm text-navy-700 mb-2 flex items-center">
                    <span className="inline-flex items-center justify-center bg-navy-100 text-navy-800 w-5 h-5 rounded-full mr-2 text-xs">
                      {selectedBottles.length}
                    </span>
                    Selected Bottles
                  </h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                    {selectedBottles.map(b => (
                      <div key={b.id_bottle} className="flex items-center gap-2 bg-white border border-gray-200 p-2.5 rounded-md">
                        <div className="flex-1 font-medium text-gray-700">{b.name}</div>
                        <div className="flex items-center">
                          <label className="text-xs text-gray-500 mr-2 whitespace-nowrap">Amount (ml):</label>
                          <input 
                            type="number" 
                            min={1} 
                            value={b.amount_ml} 
                            onChange={(e) => updateBottleAmount(b.id_bottle, Number(e.target.value || 0))} 
                            className="w-16 p-1 border rounded text-center"
                          />
                        </div>
                        <button 
                          type="button" 
                          onClick={() => removeBottle(b.id_bottle)} 
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          title="Remove"
                        >
                          <FaMinus size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Supplies selector with improved styling */}
            <div className="bg-gray-50 rounded-lg p-5 shadow-sm">
              <h3 className="text-navy-800 font-medium mb-3 flex items-center">
                <FaPlus className="mr-2" />
                Supplies Selection
              </h3>
              
              <div className="relative mb-3">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaSearch className="text-gray-400" />
                </div>
                <input 
                  type="text"
                  value={supplySearch}
                  onChange={(e) => setSupplySearch(e.target.value)}
                  placeholder="Search supplies..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 bg-white rounded-md focus:ring-navy-700 focus:border-navy-700"
                />
              </div>
              
              <div className="mb-4 bg-white border border-gray-200 rounded-md overflow-hidden">
                <div className="max-h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                  {availableSupplies
                    .filter(s => (s.name || s.label || `Supply #${s.id}`).toLowerCase().includes(supplySearch.toLowerCase()))
                    .map(s => {
                      const isSelected = isSupplySelected(s.id);
                      return (
                        <div 
                          key={s.id} 
                          className={`flex items-center justify-between p-2.5 cursor-pointer hover:bg-navy-50 border-b border-gray-100 ${
                            isSelected ? 'bg-navy-50/50' : ''
                          }`}
                          onClick={() => !isSelected && addSupply(s.id)}
                        >
                          <div className="font-medium text-gray-700">{s.name || s.label || `Supply #${s.id}`}</div>
                          <div className="flex items-center justify-center w-6 h-6 rounded-full">
                            {!isSelected ? (
                              <FaPlus className="text-navy-600" />
                            ) : (
                              <FaMinus className="text-red-500" onClick={(e) => {
                                e.stopPropagation();
                                removeSupply(s.id);
                              }} />
                            )}
                          </div>
                        </div>
                      );
                    })
                  }
                </div>
              </div>
              
              <button 
                type="button" 
                onClick={() => loadSupplies(suppliesPage + 1)} 
                className="w-full py-2 bg-white border border-gray-200 rounded-md text-sm font-medium text-navy-700 hover:bg-gray-50 transition-colors"
              >
                Load more supplies
              </button>
              
              {selectedSupplies.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-medium text-sm text-navy-700 mb-2 flex items-center">
                    <span className="inline-flex items-center justify-center bg-navy-100 text-navy-800 w-5 h-5 rounded-full mr-2 text-xs">
                      {selectedSupplies.length}
                    </span>
                    Selected Supplies
                  </h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                    {selectedSupplies.map(s => (
                      <div key={s.id_supplies} className="flex items-center gap-2 bg-white border border-gray-200 p-2.5 rounded-md">
                        <div className="flex-1 font-medium text-gray-700">{s.name}</div>
                        <button 
                          type="button" 
                          onClick={() => removeSupply(s.id_supplies)} 
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          title="Remove"
                        >
                          <FaMinus size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="sticky bottom-0 pt-4 pb-2 bg-white border-t mt-6">
              <div className="flex justify-end space-x-3">
                <button 
                  type="button" 
                  onClick={handleClose} 
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50" 
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isLoading} 
                  className="px-6 py-2 bg-navy-700 text-white rounded-md shadow-sm hover:bg-navy-800 disabled:opacity-50 transition-colors"
                >
                  {isLoading ? (isEditing ? "Updating..." : "Saving...") : isEditing ? "Update" : "Create"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddCocktail;