import { NavLink } from "react-router";
import { UtensilsCrossed, Home } from "lucide-react";
import { motion } from "motion/react";

export function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] bg-stone-50 px-4 text-center">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <UtensilsCrossed className="w-16 h-16 text-amber-500 mx-auto mb-6" />
        <h1 className="text-6xl font-serif font-bold text-stone-900 mb-4">404</h1>
        <p className="text-xl text-stone-600 mb-2">Có vẻ trang này đã "hết hàng"</p>
        <p className="text-stone-500 mb-10 max-w-md mx-auto">
          Trang bạn đang tìm không tồn tại hoặc đã được di chuyển. Hãy quay lại trang chủ để tiếp tục khám phá ẩm
          thực tại Hương Vị.
        </p>
        <NavLink
          to="/"
          className="inline-flex items-center gap-2 px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white rounded-full font-medium transition-all shadow-lg"
        >
          <Home className="w-4 h-4" /> Về trang chủ
        </NavLink>
      </motion.div>
    </div>
  );
}
