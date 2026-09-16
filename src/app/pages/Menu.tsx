import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Star, Sparkles, SearchX, Plus } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { useData } from "../contexts/DataContext";
import { useCart } from "../contexts/CartContext";
import { toast } from "sonner";

const API_BASE = 'http://localhost:3003';
function imageUrl(src: string | undefined | null) {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return `${API_BASE}${src}`;
}

const CATEGORIES = [
  { id: "all", name: "Tất cả" },
  { id: "starters", name: "Khai vị" },
  { id: "mains", name: "Món chính" },
  { id: "desserts", name: "Tráng miệng" },
  { id: "drinks", name: "Đồ uống" },
];

export function Menu() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");
  const { menuItems } = useData();
  const { addToCart } = useCart();

  const activeItems = menuItems.filter((item) => item.status === "active");

  const filteredItems = useMemo(() => {
    const byCategory =
      activeCategory === "all" ? activeItems : activeItems.filter((item) => item.category === activeCategory);

    if (!query.trim()) return byCategory;

    const q = query.trim().toLowerCase();
    return byCategory.filter(
      (item) => item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
    );
  }, [activeItems, activeCategory, query]);

  return (
    <div className="flex flex-col w-full bg-stone-50 min-h-screen pt-12 pb-24">
      <div className="max-w-6xl mx-auto px-4 w-full">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-stone-900 mb-4">Thực Đơn</h1>
          <div className="w-24 h-1 bg-amber-500 mx-auto rounded-full mb-8"></div>
          <p className="text-stone-600 max-w-2xl mx-auto">
            Mỗi món ăn là một tác phẩm nghệ thuật, được chuẩn bị bằng cả trái tim bởi những đầu bếp tài hoa nhất của
            chúng tôi.
          </p>
        </div>

        {/* Search */}
        <div className="max-w-md mx-auto mb-8 relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm món ăn, ví dụ: cá hồi, tiramisu..."
            className="w-full pl-11 pr-4 py-3 rounded-full border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-colors text-sm"
            aria-label="Tìm kiếm món ăn"
          />
        </div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat.id
                  ? "bg-amber-600 text-white shadow-md"
                  : "bg-white text-stone-600 hover:bg-stone-100 border border-stone-200"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Items */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-stone-100">
            <SearchX className="w-12 h-12 text-stone-300 mx-auto mb-4" />
            <p className="text-stone-500">Không tìm thấy món ăn phù hợp.</p>
            {query && (
              <button
                onClick={() => setQuery("")}
                className="mt-4 text-amber-600 font-medium text-sm hover:underline"
              >
                Xóa từ khóa tìm kiếm
              </button>
            )}
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  key={item.id}
                  className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden flex group hover:shadow-lg transition-shadow"
                >
                  <div className="w-32 sm:w-40 flex-shrink-0 relative overflow-hidden">
                    <ImageWithFallback
                      src={imageUrl(item.image)}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    {item.featured && (
                      <div className="absolute top-2 left-2 bg-amber-600 text-white text-[10px] font-semibold px-2 py-1 rounded-full flex items-center gap-1 shadow">
                        <Sparkles className="w-3 h-3" /> Nổi bật
                      </div>
                    )}
                  </div>
                  <div className="flex-1 p-5 flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="text-lg font-bold text-stone-900 font-serif leading-tight">{item.name}</h3>
                    </div>
                    {item.rating != null && (
                      <div className="flex items-center gap-1 text-amber-500 mb-2">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="text-xs font-medium text-stone-600">{Number(item.rating).toFixed(1)}</span>
                      </div>
                    )}
                    <p className="text-stone-500 text-sm leading-relaxed flex-1 line-clamp-3">{item.description}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-lg font-bold text-amber-600 font-serif">{item.price}</span>
                      <button
                        onClick={() => {
                          addToCart({
                            menu_item_id: item.id,
                            name: item.name,
                            price: item.price,
                            image: item.image,
                          });
                        }}
                        className="p-2 bg-amber-600 hover:bg-amber-700 text-white rounded-full transition-colors"
                        title="Thêm vào giỏ hàng"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Footer note */}
        <div className="mt-12 text-center">
          <p className="text-stone-500 text-sm">* Giá chưa bao gồm 10% VAT và 5% phí phục vụ.</p>
        </div>
      </div>
    </div>
  );
}