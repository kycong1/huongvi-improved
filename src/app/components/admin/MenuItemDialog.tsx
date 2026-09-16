import { useEffect, useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import { MenuItem } from "../../contexts/DataContext";
import { api } from "../../services/api";
import { Upload, X, Loader2 } from "lucide-react";

const CATEGORY_OPTIONS = [
  { value: "starters", label: "Khai vị" },
  { value: "mains", label: "Món chính" },
  { value: "desserts", label: "Tráng miệng" },
  { value: "drinks", label: "Đồ uống" },
];

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800";

const API_BASE_URL = 'http://localhost:3003';

type MenuItemFormData = Omit<MenuItem, "id">;

interface MenuItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: MenuItem | null;
  onSubmit: (data: MenuItemFormData) => void;
}

export function MenuItemDialog({ open, onOpenChange, initialData, onSubmit }: MenuItemDialogProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("mains");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [featured, setFeatured] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setName(initialData?.name ?? "");
      setCategory(initialData?.category ?? "mains");
      setPrice(initialData?.price ?? "");
      setDescription(initialData?.description ?? "");
      setImage(initialData?.image ?? "");
      setFeatured(initialData?.featured ?? false);
      setError(null);
    }
  }, [open, initialData]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      setError("Chỉ chấp nhận file ảnh (JPEG, PNG, GIF, WEBP)");
      return;
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError("File ảnh không được quá 10MB");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const result = await api.uploadImage(file);
      setImage(result.imageUrl);
    } catch (err: any) {
      setError(err.message || "Upload ảnh thất bại");
    } finally {
      setUploading(false);
    }

    // Reset file input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = () => {
    setImage("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !price.trim() || !description.trim()) {
      setError("Vui lòng điền đầy đủ tên món, giá và mô tả.");
      return;
    }

    onSubmit({
      name: name.trim(),
      category,
      price: price.trim(),
      description: description.trim(),
      image: image.trim() || DEFAULT_IMAGE,
      featured,
      status: initialData?.status ?? "active",
      rating: initialData?.rating,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {initialData ? "Sửa món ăn" : "Thêm món mới"}
          </DialogTitle>
          <DialogDescription>
            {initialData ? "Cập nhật thông tin món ăn trong thực đơn." : "Điền thông tin để thêm món ăn mới vào thực đơn."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">{error}</div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-stone-700">Tên món</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Bò Wagyu Nướng Đá"
              className="w-full px-3 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-stone-700">Danh mục</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm bg-white"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-stone-700">Giá bán</label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="VD: 450.000đ"
                className="w-full px-3 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-stone-700">Mô tả</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Mô tả ngắn gọn về món ăn..."
              className="w-full px-3 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-stone-700">Hình ảnh món ăn</label>

            {/* Image upload area */}
            <div
              onClick={() => !uploading && fileInputRef.current?.click()}
              className={`
                relative border-2 border-dashed rounded-lg p-4 text-center cursor-pointer
                transition-colors
                ${uploading ? 'border-amber-300 bg-amber-50 cursor-wait' : 'border-stone-200 hover:border-amber-400 hover:bg-amber-50/30'}
              `}
            >
              {uploading ? (
                <div className="flex flex-col items-center gap-2 py-4">
                  <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
                  <span className="text-sm text-stone-500">Đang tải ảnh lên...</span>
                </div>
              ) : image ? (
                <div className="relative inline-block">
                  <img
                    src={`${API_BASE_URL}${image}`}
                    alt="Preview"
                    className="max-h-40 rounded-lg mx-auto object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage();
                    }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 shadow hover:bg-red-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 py-4">
                  <Upload className="w-8 h-8 text-stone-400" />
                  <span className="text-sm text-stone-500">Nhấn để chọn ảnh từ máy tính</span>
                  <span className="text-xs text-stone-400">JPEG, PNG, GIF, WEBP (tối đa 10MB)</span>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp,image/jpg"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="w-4 h-4 text-amber-600 rounded border-stone-300 focus:ring-amber-500"
            />
            <span className="text-sm text-stone-700">Hiển thị là món nổi bật trên trang chủ</span>
          </label>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex-1 px-4 py-2.5 rounded-lg border border-stone-200 text-stone-600 text-sm font-medium hover:bg-stone-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="flex-1 px-4 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? "Đang tải ảnh..." : initialData ? "Lưu thay đổi" : "Thêm món"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}