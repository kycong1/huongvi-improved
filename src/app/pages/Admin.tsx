import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../contexts/AuthContext";
import { useData, MenuItem, Reservation } from "../contexts/DataContext";
import { api } from "../services/api";
import { toast } from "sonner";
import {
  Users,
  Utensils,
  CalendarDays,
  LayoutDashboard,
  Settings,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  Edit,
  MessageSquare,
  Search,
  Sparkles,
  BarChart3,
  Eye,
  DollarSign,
} from "lucide-react";
import { motion } from "motion/react";
import {
  BarChart,
  PieChart,
  Pie,
  Cell,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";

const API_BASE = 'http://localhost:3003';
function imageUrl(src: string | undefined | null) {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return `${API_BASE}${src}`;
}
import { MenuItemDialog } from "../components/admin/MenuItemDialog";
import { ReservationDialog, NewReservationFormData } from "../components/admin/ReservationDialog";
import { OrderDetailModal } from "../components/admin/OrderDetailModal";
import { AnalyticsPanel } from "../components/admin/AnalyticsPanel";

const STATUS_LABEL: Record<Reservation["status"], { label: string; className: string; icon: typeof Clock }> = {
  pending: { label: "Chờ duyệt", className: "text-amber-600 bg-amber-50", icon: Clock },
  confirmed: { label: "Đã xác nhận", className: "text-green-600 bg-green-50", icon: CheckCircle2 },
  cancelled: { label: "Đã hủy", className: "text-red-600 bg-red-50", icon: XCircle },
};

const ORDER_STATUS_CONFIG: Record<string, { label: string; className: string; icon: typeof Clock }> = {
  pending: { label: "Chờ xác nhận", className: "text-amber-600 bg-amber-50", icon: Clock },
  confirmed: { label: "Đã xác nhận", className: "text-blue-600 bg-blue-50", icon: CheckCircle2 },
  preparing: { label: "Đang chuẩn bị", className: "text-purple-600 bg-purple-50", icon: Clock },
  ready: { label: "Sẵn sàng", className: "text-green-600 bg-green-50", icon: CheckCircle2 },
  delivered: { label: "Đã giao", className: "text-stone-600 bg-stone-100", icon: CheckCircle2 },
  cancelled: { label: "Đã hủy", className: "text-red-600 bg-red-50", icon: XCircle },
};

// Sample chart data for dashboard
const SAMPLE_REVENUE_DATA = [
  { date: "T2", revenue: 4500000, orders: 12 },
  { date: "T3", revenue: 6200000, orders: 18 },
  { date: "T4", revenue: 3800000, orders: 10 },
  { date: "T5", revenue: 7100000, orders: 22 },
  { date: "T6", revenue: 8900000, orders: 28 },
  { date: "T7", revenue: 12500000, orders: 35 },
  { date: "CN", revenue: 11200000, orders: 32 },
];

const SAMPLE_STATUS_DISTRIBUTION = [
  { name: "Chờ XN", value: 8, color: "#f59e0b" },
  { name: "Đã XN", value: 15, color: "#3b82f6" },
  { name: "Đang CB", value: 12, color: "#8b5cf6" },
  { name: "Sẵn sàng", value: 20, color: "#10b981" },
  { name: "Đã hủy", value: 5, color: "#ef4444" },
];

function formatCurrency(value: number) {
  if (value >= 1000000) return (value / 1000000).toFixed(1) + "tr";
  if (value >= 1000) return (value / 1000).toFixed(0) + "k";
  return value.toLocaleString("vi-VN") + "đ";
}

function formatFullCurrency(value: number) {
  return value.toLocaleString("vi-VN") + "đ";
}

export function Admin() {
  const { user } = useAuth();
  const {
    reservations,
    updateReservationStatus,
    deleteReservation,
    addReservation,
    refreshReservations,
    menuItems,
    addMenuItem,
    updateMenuItem,
    updateMenuItemStatus,
    deleteMenuItem,
    orders,
    refreshOrders,
  } = useData();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");

  // Reservations tab state
  const [reservationSearch, setReservationSearch] = useState("");
  const [reservationDialogOpen, setReservationDialogOpen] = useState(false);

  // Orders tab state
  const [orderSearch, setOrderSearch] = useState("");
  const [filteredOrders, setFilteredOrders] = useState<any[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Menu tab state
  const [menuSearch, setMenuSearch] = useState("");
  const [menuDialogOpen, setMenuDialogOpen] = useState(false);
  const [editingMenuItem, setEditingMenuItem] = useState<MenuItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);

  const filterOrders = () => {
    if (!orderSearch.trim()) {
      setFilteredOrders(orders);
      return;
    }
    const q = orderSearch.trim().toLowerCase();
    setFilteredOrders(
      orders.filter((order) =>
        order.customer_name.toLowerCase().includes(q) ||
        order.customer_phone.includes(q) ||
        order.id.toLowerCase().includes(q)
      )
    );
  };

  useEffect(() => {
    filterOrders();
  }, [orderSearch, orders]);

  if (!user || user.role !== "Admin") {
    navigate("/login");
    return null;
  }

  const handleUpdateOrderStatus = async (id: string, status: string) => {
    try {
      await api.updateOrderStatus(id, status);
      toast.success(`Đã cập nhật trạng thái đơn hàng`);
      refreshOrders();
      setSelectedOrderId(null);
    } catch (error: any) {
      toast.error(error.message || "Cập nhật thất bại");
    }
  };

  const handleCancelOrder = async (id: string) => {
    if (!confirm("Bạn có chắc muốn hủy đơn hàng này?")) return;
    try {
      await api.cancelOrder(id);
      toast.success("Đã hủy đơn hàng");
      refreshOrders();
    } catch (error: any) {
      toast.error(error.message || "Hủy đơn hàng thất bại");
    }
  };

  const filteredReservations = reservations.filter((res) => {
    if (!reservationSearch.trim()) return true;
    const q = reservationSearch.trim().toLowerCase();
    return res.name.toLowerCase().includes(q) || res.phone.includes(q) || res.id.toLowerCase().includes(q);
  });

  const filteredMenuItems = menuItems.filter((item) => {
    if (!menuSearch.trim()) return true;
    const q = menuSearch.trim().toLowerCase();
    return item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
  });

  const handleApprove = (id: string) => {
    updateReservationStatus(id, "confirmed");
    toast.success(`Đã xác nhận đặt bàn ${id}`);
  };

  const handleReject = (id: string) => {
    updateReservationStatus(id, "cancelled");
    toast.info(`Đã từ chối đặt bàn ${id}`);
  };

  const handleDeleteReservation = (res: Reservation) => {
    deleteReservation(res.id);
    toast.success(`Đã xóa yêu cầu đặt bàn của ${res.name}`);
  };

  const handleConfirmPayment = async (reservationId: string) => {
    try {
      await api.confirmPayment(reservationId);
      toast.success(`Đã xác nhận thanh toán cho đặt bàn ${reservationId}`);
      refreshReservations();
    } catch (error: any) {
      toast.error(error.message || "Xác nhận thanh toán thất bại");
    }
  };

  const handleAddReservation = async (data: NewReservationFormData) => {
    try {
      const created = await addReservation(data);
      toast.success(`Đã thêm yêu cầu đặt bàn`, { description: `Mã: ${created.id}` });
    } catch (error: any) {
      toast.error(error.message || "Thêm đặt bàn thất bại");
    }
  };

  const handleSaveMenuItem = (data: Omit<MenuItem, "id">) => {
    if (editingMenuItem) {
      updateMenuItem(editingMenuItem.id, data);
      toast.success(`Đã cập nhật món "${data.name}"`);
    } else {
      addMenuItem(data);
      toast.success(`Đã thêm món mới "${data.name}"`);
    }
    setEditingMenuItem(null);
  };

  const openEditMenuItem = (item: MenuItem) => {
    setEditingMenuItem(item);
    setMenuDialogOpen(true);
  };

  const openAddMenuItem = () => {
    setEditingMenuItem(null);
    setMenuDialogOpen(true);
  };

  const confirmDeleteMenuItem = () => {
    if (!deleteTarget) return;
    deleteMenuItem(deleteTarget.id);
    toast.success(`Đã xóa món "${deleteTarget.name}"`);
    setDeleteTarget(null);
  };

  // Dashboard analytics
  const totalRevenue = orders.reduce((sum, o) => {
    const num = parseFloat(o.total_amount?.replace(/\./g, "").replace("đ", "") || "0");
    return sum + num;
  }, 0);

  const pendingOrdersCount = orders.filter((o) => o.status === "pending").length;
  const activeMenuItems = menuItems.filter((m) => m.status === "active").length;
  const totalGuests = reservations.filter((r) => r.status !== "cancelled").reduce((acc, r) => acc + r.guests, 0);

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-stone-900 font-serif">Tổng Quan</h2>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center mb-3">
                  <Utensils className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-xs text-stone-500 font-medium">Doanh thu</p>
                <p className="text-xl font-bold text-stone-900 mt-0.5">{formatFullCurrency(totalRevenue)}</p>
                <p className="text-[10px] text-stone-400 mt-1">Từ {orders.length} đơn hàng</p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mb-3">
                  <CalendarDays className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-xs text-stone-500 font-medium">Đặt bàn</p>
                <p className="text-xl font-bold text-stone-900 mt-0.5">{reservations.length}</p>
                <p className="text-[10px] text-stone-400 mt-1">{totalGuests} khách dự kiến</p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
                <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center mb-3">
                  <Users className="w-5 h-5 text-amber-600" />
                </div>
                <p className="text-xs text-stone-500 font-medium">Đơn chờ</p>
                <p className="text-xl font-bold text-stone-900 mt-0.5">{pendingOrdersCount}</p>
                <p className="text-[10px] text-stone-400 mt-1">Cần xử lý ngay</p>
              </div>
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
                <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center mb-3">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                </div>
                <p className="text-xs text-stone-500 font-medium">Món đang phục vụ</p>
                <p className="text-xl font-bold text-stone-900 mt-0.5">{activeMenuItems}</p>
                <p className="text-[10px] text-stone-400 mt-1">trong thực đơn</p>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
                <h3 className="text-sm font-bold text-stone-900 mb-6 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-amber-600" /> Doanh thu theo ngày
                </h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={SAMPLE_REVENUE_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#a8a29e" />
                    <YAxis tick={{ fontSize: 12 }} stroke="#a8a29e" tickFormatter={formatCurrency} />
                    <Tooltip
                      formatter={(value: number) => [formatFullCurrency(value), "Doanh thu"]}
                      contentStyle={{ borderRadius: 12, border: "1px solid #e7e5e4" }}
                    />
                    <Bar dataKey="revenue" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
                <h3 className="text-sm font-bold text-stone-900 mb-6 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-amber-600" /> Trạng thái đơn hàng
                </h3>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={SAMPLE_STATUS_DISTRIBUTION}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {SAMPLE_STATUS_DISTRIBUTION.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number, name: string) => [value, name]}
                      contentStyle={{ borderRadius: 12, border: "1px solid #e7e5e4" }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={30}
                      formatter={(value: string) => <span className="text-xs text-stone-600">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Reservations Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-6">
              <h3 className="text-lg font-bold text-stone-900 mb-6">Yêu cầu đặt bàn mới nhất</h3>
              {reservations.length === 0 ? (
                <p className="text-sm text-stone-400 text-center py-8">Chưa có yêu cầu đặt bàn nào.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left text-stone-600">
                    <thead className="text-xs text-stone-500 uppercase bg-stone-50 rounded-lg">
                      <tr>
                        <th className="px-6 py-4 rounded-l-lg">Khách hàng</th>
                        <th className="px-6 py-4">Liên hệ</th>
                        <th className="px-6 py-4">Ngày giờ</th>
                        <th className="px-6 py-4">Số lượng</th>
                        <th className="px-6 py-4 rounded-r-lg">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.slice(0, 5).map((res) => {
                        const status = STATUS_LABEL[res.status];
                        const StatusIcon = status.icon;
                        return (
                          <tr key={res.id} className="border-b border-stone-100 last:border-0">
                            <td className="px-6 py-4 font-medium text-stone-900">{res.name}</td>
                            <td className="px-6 py-4">{res.phone}</td>
                            <td className="px-6 py-4">
                              {res.date} • {res.time}
                            </td>
                            <td className="px-6 py-4">{res.guests} người</td>
                            <td className="px-6 py-4">
                              <span className={`flex items-center gap-1 px-2 py-1 rounded-md w-max ${status.className}`}>
                                <StatusIcon className="w-3 h-3" /> {status.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );

      case "reservations":
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-2xl font-bold text-stone-900 font-serif">Quản Lý Đặt Bàn</h2>
              <button
                onClick={() => setReservationDialogOpen(true)}
                className="bg-stone-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-stone-800 transition-colors"
              >
                + Thêm yêu cầu
              </button>
            </div>

            <div className="relative max-w-sm">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={reservationSearch}
                onChange={(e) => setReservationSearch(e.target.value)}
                placeholder="Tìm theo tên, SĐT hoặc mã đặt bàn..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm bg-white"
              />
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
              {filteredReservations.length === 0 ? (
                <p className="text-sm text-stone-400 text-center py-12">Không tìm thấy yêu cầu đặt bàn nào.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left text-stone-600">
                    <thead className="text-xs text-stone-500 uppercase bg-stone-50">
                      <tr>
                        <th className="px-6 py-4">Mã Đặt</th>
                        <th className="px-6 py-4">Khách hàng</th>
                        <th className="px-6 py-4">Ngày giờ</th>
                        <th className="px-6 py-4">Số lượng</th>
                        <th className="px-6 py-4">Trạng thái</th>
                        <th className="px-6 py-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredReservations.map((res) => {
                        const status = STATUS_LABEL[res.status];
                        const StatusIcon = status.icon;
                        return (
                          <tr key={res.id} className="border-b border-stone-100 hover:bg-stone-50/50">
                            <td className="px-6 py-4 font-mono text-xs">{res.id}</td>
                            <td className="px-6 py-4">
                              <div className="font-medium text-stone-900">{res.name}</div>
                              <div className="text-xs text-stone-500">{res.phone}</div>
                              {res.note && (
                                <div className="text-xs text-amber-600 mt-1 flex items-center gap-1">
                                  <MessageSquare className="w-3 h-3" /> {res.note}
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              {res.date}
                              <br />
                              <span className="text-stone-900 font-medium">{res.time}</span>
                            </td>
                            <td className="px-6 py-4">{res.guests} người</td>
                            <td className="px-6 py-4">
                              <span className={`flex items-center gap-1 w-max ${status.className.split(" ")[0]}`}>
                                <StatusIcon className="w-4 h-4" /> {status.label}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                              {(res as any).payment_method && (res as any).payment_method !== 'cash' && (res as any).payment_status === 'unpaid' && (
                                <button
                                  onClick={() => handleConfirmPayment(res.id)}
                                  className="text-green-600 hover:underline text-xs font-medium flex items-center gap-1"
                                  title="Xác nhận đã nhận tiền"
                                >
                                  <DollarSign className="w-3 h-3" /> Xác nhận TT
                                </button>
                              )}
                              {res.status === "pending" && (
                                <>
                                  <button
                                    onClick={() => handleApprove(res.id)}
                                    className="text-blue-600 hover:underline text-xs font-medium"
                                  >
                                    Duyệt
                                  </button>
                                  <button
                                    onClick={() => handleReject(res.id)}
                                    className="text-red-600 hover:underline text-xs font-medium"
                                  >
                                    Từ chối
                                  </button>
                                </>
                              )}
                              <button
                                onClick={() => handleDeleteReservation(res)}
                                className="text-stone-400 hover:text-red-600 transition-colors inline-flex align-middle"
                                title="Xóa"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );

      case "orders":
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-2xl font-bold text-stone-900 font-serif">Quản Lý Đơn Hàng</h2>
            </div>

            <div className="relative max-w-sm">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Tìm theo tên, SĐT hoặc mã đơn hàng..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm bg-white"
              />
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
              {filteredOrders.length === 0 ? (
                <p className="text-sm text-stone-400 text-center py-12">Không tìm thấy đơn hàng nào.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left text-stone-600">
                    <thead className="text-xs text-stone-500 uppercase bg-stone-50">
                      <tr>
                        <th className="px-6 py-4">Mã Đơn</th>
                        <th className="px-6 py-4">Khách hàng</th>
                        <th className="px-6 py-4">Tổng tiền</th>
                        <th className="px-6 py-4">Trạng thái</th>
                        <th className="px-6 py-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((order) => {
                        const statusConfig = ORDER_STATUS_CONFIG[order.status as keyof typeof ORDER_STATUS_CONFIG] || ORDER_STATUS_CONFIG.pending;
                        const StatusIcon = statusConfig.icon;
                        return (
                          <tr key={order.id} className="border-b border-stone-100 hover:bg-stone-50/50">
                            <td className="px-6 py-4 font-mono text-xs">{order.id}</td>
                            <td className="px-6 py-4">
                              <div className="font-medium text-stone-900">{order.customer_name}</div>
                              <div className="text-xs text-stone-500">{order.customer_phone}</div>
                            </td>
                            <td className="px-6 py-4 font-medium">{order.total_amount}</td>
                            <td className="px-6 py-4">
                              <span className={`flex items-center gap-1 w-max px-2 py-1 rounded-md ${statusConfig.className}`}>
                                <StatusIcon className="w-3 h-3" /> {statusConfig.label}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                              <button
                                onClick={() => setSelectedOrderId(order.id)}
                                className="text-stone-400 hover:text-amber-600 transition-colors inline-flex align-middle"
                                title="Xem chi tiết"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              {order.status === "pending" && (
                                <>
                                  <button
                                    onClick={() => handleUpdateOrderStatus(order.id, "confirmed")}
                                    className="text-blue-600 hover:underline text-xs font-medium"
                                  >
                                    Xác nhận
                                  </button>
                                  <button
                                    onClick={() => handleUpdateOrderStatus(order.id, "cancelled")}
                                    className="text-red-600 hover:underline text-xs font-medium"
                                  >
                                    Hủy
                                  </button>
                                </>
                              )}
                              {order.status === "confirmed" && (
                                <button
                                  onClick={() => handleUpdateOrderStatus(order.id, "preparing")}
                                  className="text-purple-600 hover:underline text-xs font-medium"
                                >
                                  Chuẩn bị
                                </button>
                              )}
                              {order.status === "preparing" && (
                                <button
                                  onClick={() => handleUpdateOrderStatus(order.id, "ready")}
                                  className="text-green-600 hover:underline text-xs font-medium"
                                >
                                  Hoàn thành
                                </button>
                              )}
                              <button
                                onClick={() => handleCancelOrder(order.id)}
                                className="text-red-600 hover:underline text-xs font-medium"
                              >
                                Hủy
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );

      case "menu":
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <h2 className="text-2xl font-bold text-stone-900 font-serif">Quản Lý Thực Đơn</h2>
              <button
                onClick={openAddMenuItem}
                className="bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-amber-700 transition-colors"
              >
                + Thêm món mới
              </button>
            </div>

            <div className="relative max-w-sm">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                placeholder="Tìm theo tên món hoặc danh mục..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm bg-white"
              />
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
              {filteredMenuItems.length === 0 ? (
                <p className="text-sm text-stone-400 text-center py-12">Không tìm thấy món ăn nào.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left text-stone-600">
                    <thead className="text-xs text-stone-500 uppercase bg-stone-50">
                      <tr>
                        <th className="px-6 py-4">Món</th>
                        <th className="px-6 py-4">Danh mục</th>
                        <th className="px-6 py-4">Giá bán</th>
                        <th className="px-6 py-4">Tình trạng</th>
                        <th className="px-6 py-4 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMenuItems.map((item) => (
                        <tr key={item.id} className="border-b border-stone-100 hover:bg-stone-50/50">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-stone-100">
                                <ImageWithFallback
                                  src={imageUrl(item.image)}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <div className="font-medium text-stone-900 flex items-center gap-1.5">
                                  {item.name}
                                  {item.featured && <Sparkles className="w-3.5 h-3.5 text-amber-500" />}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="bg-stone-100 text-stone-700 px-2.5 py-1 rounded-full text-xs">
                              {item.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-medium">{item.price}</td>
                          <td className="px-6 py-4">
                            <select
                              value={item.status}
                              onChange={(e) => {
                                updateMenuItemStatus(item.id, e.target.value as "active" | "inactive");
                                toast.success(
                                  `Đã đổi trạng thái "${item.name}" thành ${
                                    e.target.value === "active" ? "Đang phục vụ" : "Tạm ngưng"
                                  }`
                                );
                              }}
                              className={`text-xs font-medium border-0 bg-transparent focus:ring-0 cursor-pointer ${
                                item.status === "active" ? "text-green-600" : "text-stone-400"
                              }`}
                            >
                              <option value="active">Đang phục vụ</option>
                              <option value="inactive">Tạm ngưng</option>
                            </select>
                          </td>
                          <td className="px-6 py-4 text-right space-x-3 whitespace-nowrap">
                            <button
                              onClick={() => openEditMenuItem(item)}
                              className="text-stone-400 hover:text-amber-600 transition-colors"
                              title="Sửa"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(item)}
                              className="text-stone-400 hover:text-red-600 transition-colors"
                              title="Xóa"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );

      case "analytics":
        return <AnalyticsPanel />;

      case "settings":
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-stone-900 font-serif">Cài Đặt</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-6 max-w-lg">
              <p className="text-sm text-stone-500 mb-4">Thông tin tài khoản đang đăng nhập:</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-500">Email</span>
                  <span className="font-medium text-stone-800">{user.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Vai trò</span>
                  <span className="font-medium text-amber-600">{user.role}</span>
                </div>
              </div>
              <p className="text-xs text-stone-400 mt-6">
                Đây là bản demo lưu dữ liệu cục bộ (localStorage) trên trình duyệt của bạn.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const navItems = [
    { id: "dashboard", label: "Tổng Quan", icon: LayoutDashboard },
    { id: "reservations", label: "Đặt Bàn", icon: CalendarDays },
    { id: "orders", label: "Đơn Hàng", icon: Utensils },
    { id: "menu", label: "Thực Đơn", icon: Utensils },
    { id: "analytics", label: "Phân Tích", icon: BarChart3 },
    { id: "settings", label: "Cài Đặt", icon: Settings },
  ];

  return (
    <div className="flex min-h-[calc(100vh-80px)] bg-stone-50">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 flex-col bg-white border-r border-stone-200">
        <div className="p-6">
          <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-4">Admin Dashboard</p>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium ${
                    isActive ? "bg-amber-50 text-amber-600" : "text-stone-600 hover:bg-stone-50 hover:text-stone-900"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? "text-amber-600" : "text-stone-400"}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10">
        {/* Mobile Tabs */}
        <div className="md:hidden flex overflow-x-auto space-x-2 pb-4 mb-4 hide-scrollbar">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeTab === item.id ? "bg-amber-600 text-white" : "bg-white text-stone-600 border border-stone-200"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          {renderContent()}
        </motion.div>
      </main>

      {/* Dialogs */}
      <MenuItemDialog
        open={menuDialogOpen}
        onOpenChange={(open) => {
          setMenuDialogOpen(open);
          if (!open) setEditingMenuItem(null);
        }}
        initialData={editingMenuItem}
        onSubmit={handleSaveMenuItem}
      />

      <ReservationDialog
        open={reservationDialogOpen}
        onOpenChange={setReservationDialogOpen}
        onSubmit={handleAddReservation}
      />

      <OrderDetailModal
        orderId={selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
        onStatusUpdate={handleUpdateOrderStatus}
      />

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setDeleteTarget(null)}>
          <div
            className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-bold text-stone-900 mb-2">Xóa món ăn?</h3>
            <p className="text-sm text-stone-500 mb-6">
              Bạn có chắc muốn xóa "{deleteTarget.name}" khỏi thực đơn? Hành động này không thể hoàn tác.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 px-4 py-2.5 rounded-lg border border-stone-200 text-stone-600 text-sm font-medium hover:bg-stone-50 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={confirmDeleteMenuItem}
                className="flex-1 px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
              >
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}