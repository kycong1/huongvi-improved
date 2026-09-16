import { Outlet, NavLink, useNavigate } from "react-router";
import { UtensilsCrossed, Menu as MenuIcon, X, User, LogOut, ShieldCheck, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import { DataProvider } from "../contexts/DataContext";
import { CartProvider, useCart } from "../contexts/CartContext";
import { ChatProvider } from "../contexts/ChatContext";
import { ChatBox } from "./ChatBox";
import { Toaster } from "./ui/sonner";

function Layout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const navLinks = [
    { name: "Trang chủ", path: "/" },
    { name: "Giới thiệu", path: "/about" },
    { name: "Thực đơn", path: "/menu" },
    { name: "Đặt bàn", path: "/reservations" },
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
    setIsMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-900 bg-stone-50">
      {/* Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
              <UtensilsCrossed className="w-8 h-8 text-amber-600" />
              <span className="font-serif text-2xl font-bold tracking-tight">Hương Vị</span>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive }) =>
                    `text-sm font-medium transition-colors hover:text-amber-600 ${
                      isActive ? "text-amber-600" : "text-stone-600"
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
              <NavLink
                to="/reservations"
                className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-full text-sm font-medium transition-colors"
              >
                Đặt bàn ngay
              </NavLink>

              {user ? (
                <div className="flex items-center gap-4 border-l border-stone-200 pl-6 ml-2">
                  <NavLink
                    to="/cart"
                    className="relative text-stone-600 hover:text-amber-600 transition-colors"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    {totalItems > 0 && (
                      <span className="absolute -top-2 -right-2 bg-amber-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-medium">
                        {totalItems}
                      </span>
                    )}
                  </NavLink>
                  {user.role === "Admin" && (
                    <NavLink
                      to="/admin"
                      className="flex items-center gap-1.5 text-amber-600 hover:text-amber-700 font-medium text-sm transition-colors bg-amber-50 px-3 py-1.5 rounded-full"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Quản trị
                    </NavLink>
                  )}
                  <div className="flex items-center gap-2">
                    <NavLink
                      to="/profile"
                      className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-600 font-medium text-sm hover:bg-amber-50 hover:text-amber-600 transition-colors"
                      title="Tài khoản của tôi"
                    >
                      {user.email[0].toUpperCase()}
                    </NavLink>
                    <button
                      onClick={handleLogout}
                      className="text-stone-500 hover:text-red-600 transition-colors p-1.5 rounded-md"
                      title="Đăng xuất"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <NavLink
                    to="/cart"
                    className="relative text-stone-600 hover:text-amber-600 transition-colors"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    {totalItems > 0 && (
                      <span className="absolute -top-2 -right-2 bg-amber-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-medium">
                        {totalItems}
                      </span>
                    )}
                  </NavLink>
                  <NavLink
                    to="/login"
                    className="flex items-center gap-2 text-stone-600 hover:text-amber-600 transition-colors text-sm font-medium ml-2"
                  >
                    <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center group-hover:bg-amber-50">
                      <User className="w-4 h-4" />
                    </div>
                    <span>Đăng nhập</span>
                  </NavLink>
                </>
              )}
            </nav>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-stone-600 hover:text-amber-600 transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white shadow-lg">
            <div className="px-4 pt-2 pb-6 space-y-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-3 rounded-md text-base font-medium ${
                      isActive
                        ? "bg-amber-50 text-amber-600"
                        : "text-stone-600 hover:bg-stone-50 hover:text-amber-600"
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
              
              <div className="h-px bg-stone-200 my-2 mx-3"></div>
              
              {user ? (
                <>
                  <NavLink
                    to="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-3 rounded-md text-base font-medium text-stone-600 hover:bg-stone-50 hover:text-amber-600 flex items-center gap-2"
                  >
                    <User className="w-5 h-5" /> Tài khoản ({user.email})
                  </NavLink>
                  {user.role === "Admin" && (
                    <NavLink
                      to="/admin"
                      onClick={() => setIsMenuOpen(false)}
                      className="block px-3 py-3 rounded-md text-base font-medium text-amber-600 hover:bg-amber-50 flex items-center gap-2"
                    >
                      <ShieldCheck className="w-5 h-5" /> Quản trị (Admin)
                    </NavLink>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-3 rounded-md text-base font-medium text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <LogOut className="w-5 h-5" /> Đăng xuất
                  </button>
                </>
              ) : (
                <NavLink
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-3 rounded-md text-base font-medium flex items-center gap-2 ${
                      isActive
                        ? "bg-amber-50 text-amber-600"
                        : "text-stone-600 hover:bg-stone-50 hover:text-amber-600"
                    }`
                  }
                >
                  <User className="w-5 h-5" /> Đăng nhập / Đăng ký
                </NavLink>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4 text-white">
              <UtensilsCrossed className="w-6 h-6 text-amber-500" />
              <span className="font-serif text-xl font-bold tracking-tight">Hương Vị</span>
            </div>
            <p className="mb-4 max-w-sm">
              Mang đến trải nghiệm ẩm thực tuyệt vời với sự kết hợp hoàn hảo giữa hương vị truyền thống và phong cách hiện đại.
            </p>
          </div>
          
          <div>
            <h3 className="text-white font-semibold mb-4 uppercase tracking-wider text-sm">Liên Hệ</h3>
            <ul className="space-y-2 text-sm">
              <li>123 Đường Ẩm Thực, Quận 1</li>
              <li>TP. Hồ Chí Minh, Việt Nam</li>
              <li>SĐT: (084) 123 456 789</li>
              <li>Email: contact@huongvi.vn</li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4 uppercase tracking-wider text-sm">Giờ Mở Cửa</h3>
            <ul className="space-y-2 text-sm">
              <li>Thứ 2 - Thứ 6: 10:00 - 22:00</li>
              <li>Thứ 7 - CN: 09:00 - 23:00</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-stone-800 text-sm text-center">
          &copy; {new Date().getFullYear()} Nhà hàng Hương Vị. Tất cả các quyền được bảo lưu.
        </div>
      </footer>

      <ChatBox />
      <Toaster position="top-center" richColors />
    </div>
  );
}

export function Root() {
  return (
    <AuthProvider>
      <DataProvider>
        <CartProvider>
          <ChatProvider>
            <Layout />
          </ChatProvider>
        </CartProvider>
      </DataProvider>
    </AuthProvider>
  );
}