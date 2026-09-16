import { useState, useEffect } from "react";
import { NavLink } from "react-router";
import { User, Calendar, ShoppingBag, LogOut, ChevronRight } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../services/api";
import { toast } from "sonner";

interface Order {
  id: string;
  customer_name: string;
  total_amount: string;
  status: string;
  created_at: string;
}

export function Profile() {
  const { user, logout, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const userId = user?.id;
      if (userId) {
        const data = await api.getUserOrders(userId);
        setOrders(data);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error("Không thể tải lịch sử đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadOrders();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  const handleLogout = () => {
    logout();
    toast.success("Đăng xuất thành công");
  };

  if (authLoading) {
    return (
      <div className="flex flex-col w-full bg-stone-50 min-h-[calc(100vh-80px)] items-center justify-center py-20 px-4">
        <div className="w-12 h-12 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-stone-500">Đang tải thông tin...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col w-full bg-stone-50 min-h-[calc(100vh-80px)] items-center justify-center py-20 px-4">
        <User className="w-24 h-24 text-stone-300 mb-6" />
        <h2 className="text-3xl font-serif font-bold text-stone-900 mb-4">Chưa đăng nhập</h2>
        <p className="text-stone-500 mb-8 text-center">
          Vui lòng đăng nhập để xem thông tin tài khoản và lịch sử đơn hàng.
        </p>
        <NavLink
          to="/login"
          className="inline-flex items-center gap-2 px-8 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-full font-medium transition-colors"
        >
          Đăng nhập <ChevronRight className="w-4 h-4" />
        </NavLink>
      </div>
    );
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: "Chờ xác nhận",
      confirmed: "Đã xác nhận",
      preparing: "Đang chuẩn bị",
      ready: "Sẵn sàng",
      delivered: "Đã giao",
      cancelled: "Đã hủy",
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-amber-50 text-amber-600",
      confirmed: "bg-blue-50 text-blue-600",
      preparing: "bg-purple-50 text-purple-600",
      ready: "bg-green-50 text-green-600",
      delivered: "bg-stone-100 text-stone-600",
      cancelled: "bg-red-50 text-red-600",
    };
    return colors[status] || "bg-stone-100 text-stone-600";
  };

  return (
    <div className="flex flex-col w-full bg-stone-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 w-full">
        <h1 className="text-4xl font-serif font-bold text-stone-900 mb-8 text-center">
          Tài Khoản Của Tôi
        </h1>

        {/* User Info Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-2xl font-bold">
              {user.email[0].toUpperCase()}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-stone-900">{user.email}</h2>
              <p className="text-stone-500 text-sm">
                Vai trò: <span className="font-medium text-amber-600">{user.role}</span>
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Đăng xuất
            </button>
          </div>
        </div>

        {/* Orders Section */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100">
          <div className="flex items-center gap-2 mb-6">
            <ShoppingBag className="w-5 h-5 text-amber-600" />
            <h3 className="text-xl font-bold text-stone-900">Lịch sử đơn hàng</h3>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-stone-500">Đang tải...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="w-16 h-16 text-stone-300 mx-auto mb-4" />
              <p className="text-stone-500 mb-4">Bạn chưa có đơn hàng nào</p>
              <NavLink
                to="/menu"
                className="inline-flex items-center gap-2 text-amber-600 hover:text-amber-700 font-medium"
              >
                Xem thực đơn <ChevronRight className="w-4 h-4" />
              </NavLink>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="border border-stone-200 rounded-xl p-4 hover:border-amber-300 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-mono text-sm text-stone-600 mb-1">#{order.id}</p>
                      <p className="text-xs text-stone-400">
                        {new Date(order.created_at).toLocaleDateString('vi-VN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {getStatusLabel(order.status)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-stone-900">{order.customer_name}</p>
                      <p className="text-sm text-stone-500">{order.total_amount}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reservations Section */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 mt-8">
          <div className="flex items-center gap-2 mb-6">
            <Calendar className="w-5 h-5 text-amber-600" />
            <h3 className="text-xl font-bold text-stone-900">Đặt bàn gần đây</h3>
          </div>
          <p className="text-stone-500 text-sm text-center py-8">
            Tính năng đang phát triển...
          </p>
        </div>
      </div>
    </div>
  );
}