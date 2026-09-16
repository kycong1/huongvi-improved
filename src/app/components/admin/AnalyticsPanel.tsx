import { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  CalendarDays,
  Download,
  BarChart3,
  PieChart,
  LineChart,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  LineChart as RechartsLineChart,
  Line,
  BarChart as RechartsBarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { api } from "../../services/api";
import { useData } from "../../contexts/DataContext";

const COLORS = ["#f59e0b", "#3b82f6", "#8b5cf6", "#10b981", "#ef4444", "#14b8a6"];

const PIE_COLORS = ["#f59e0b", "#3b82f6", "#8b5cf6", "#10b981", "#ef4444"];

// Sample data for demonstration
const SAMPLE_REVENUE_DATA = [
  { date: "T2", revenue: 4500000, orders: 12 },
  { date: "T3", revenue: 6200000, orders: 18 },
  { date: "T4", revenue: 3800000, orders: 10 },
  { date: "T5", revenue: 7100000, orders: 22 },
  { date: "T6", revenue: 8900000, orders: 28 },
  { date: "T7", revenue: 12500000, orders: 35 },
  { date: "CN", revenue: 11200000, orders: 32 },
];

const SAMPLE_PEAK_HOURS = [
  { hour: "7-8", orders: 2 },
  { hour: "8-9", orders: 5 },
  { hour: "9-10", orders: 8 },
  { hour: "10-11", orders: 15 },
  { hour: "11-12", orders: 28 },
  { hour: "12-13", orders: 35 },
  { hour: "13-14", orders: 22 },
  { hour: "14-15", orders: 10 },
  { hour: "15-16", orders: 6 },
  { hour: "16-17", orders: 4 },
  { hour: "17-18", orders: 12 },
  { hour: "18-19", orders: 25 },
  { hour: "19-20", orders: 38 },
  { hour: "20-21", orders: 30 },
  { hour: "21-22", orders: 18 },
];

const SAMPLE_TOP_ITEMS = [
  { name: "Bò Wagyu Nướng Đá", count: 45, revenue: 56250000 },
  { name: "Cá Hồi Áp Chảo", count: 38, revenue: 17100000 },
  { name: "Sườn Cừu Úc", count: 32, revenue: 20800000 },
  { name: "Súp Hải Sản Vi Cá", count: 28, revenue: 7000000 },
  { name: "Panna Cotta", count: 25, revenue: 3000000 },
];

const SAMPLE_STATUS_DISTRIBUTION = [
  { name: "Chờ xác nhận", value: 8 },
  { name: "Đã xác nhận", value: 15 },
  { name: "Đang chuẩn bị", value: 12 },
  { name: "Sẵn sàng", value: 20 },
  { name: "Đã hủy", value: 5 },
];

function formatCurrency(value: number) {
  if (value >= 1000000) return (value / 1000000).toFixed(1) + "tr";
  if (value >= 1000) return (value / 1000).toFixed(0) + "k";
  return value.toLocaleString("vi-VN") + "đ";
}

function formatFullCurrency(value: number) {
  return value.toLocaleString("vi-VN") + "đ";
}

export function AnalyticsPanel() {
  const { reservations, menuItems } = useData();
  const [orders, setOrders] = useState<any[]>([]);
  const [timeRange, setTimeRange] = useState<"week" | "month" | "year">("week");

  useEffect(() => {
    api.getOrders().then(setOrders).catch(console.error);
  }, []);

  // Calculate metrics
  const totalRevenue = orders.reduce((sum, o) => {
    const num = parseFloat(o.total_amount?.replace(/\./g, "").replace("đ", "") || "0");
    return sum + num;
  }, 0);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const cancelledOrders = orders.filter((o) => o.status === "cancelled").length;
  const activeReservations = reservations.filter((r) => r.status !== "cancelled").length;
  const cancelRate = totalOrders > 0 ? ((cancelledOrders / totalOrders) * 100).toFixed(1) : "0";

  const prevWeekRevenue = totalRevenue * 0.85; // Simulated comparison
  const revenueChange = prevWeekRevenue > 0
    ? (((totalRevenue - prevWeekRevenue) / prevWeekRevenue) * 100).toFixed(1)
    : "0";

  const handleExportCSV = () => {
    const headers = ["Mã đơn", "Khách hàng", "SĐT", "Tổng tiền", "Trạng thái", "Ngày tạo"];
    const rows = orders.map((o) => [
      o.id,
      o.customer_name,
      o.customer_phone,
      o.total_amount,
      o.status,
      new Date(o.created_at).toLocaleString("vi-VN"),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bao-cao-huongvi-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-stone-900 font-serif">Phân Tích & Báo Cáo</h2>
        <div className="flex items-center gap-3">
          <div className="flex bg-white rounded-lg border border-stone-200 p-0.5">
            {(["week", "month", "year"] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  timeRange === range
                    ? "bg-amber-600 text-white"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {range === "week" ? "Tuần" : range === "month" ? "Tháng" : "Năm"}
              </button>
            ))}
          </div>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-900 text-white rounded-lg text-xs font-medium hover:bg-stone-800 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <span className="flex items-center gap-0.5 text-xs font-medium text-green-600">
              <ArrowUpRight className="w-3 h-3" /> {revenueChange}%
            </span>
          </div>
          <p className="text-xs text-stone-500 font-medium">Doanh thu</p>
          <p className="text-xl font-bold text-stone-900 mt-0.5">{formatFullCurrency(totalRevenue)}</p>
          <p className="text-[10px] text-stone-400 mt-1">So với tuần trước</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-blue-600" />
            </div>
            <span className="flex items-center gap-0.5 text-xs font-medium text-blue-600">
              <ArrowUpRight className="w-3 h-3" /> +12%
            </span>
          </div>
          <p className="text-xs text-stone-500 font-medium">Đơn hàng</p>
          <p className="text-xl font-bold text-stone-900 mt-0.5">{totalOrders}</p>
          <p className="text-[10px] text-stone-400 mt-1">{pendingOrders} đơn chờ xử lý</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5 text-amber-600" />
            </div>
            <span className="flex items-center gap-0.5 text-xs font-medium text-amber-600">
              <ArrowUpRight className="w-3 h-3" /> +8%
            </span>
          </div>
          <p className="text-xs text-stone-500 font-medium">Đặt bàn</p>
          <p className="text-xl font-bold text-stone-900 mt-0.5">{activeReservations}</p>
          <p className="text-[10px] text-stone-400 mt-1">đang hoạt động</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-red-600" />
            </div>
            <span className="flex items-center gap-0.5 text-xs font-medium text-red-600">
              <ArrowDownRight className="w-3 h-3" /> -2%
            </span>
          </div>
          <p className="text-xs text-stone-500 font-medium">Tỷ lệ hủy</p>
          <p className="text-xl font-bold text-stone-900 mt-0.5">{cancelRate}%</p>
          <p className="text-[10px] text-stone-400 mt-1">{cancelledOrders} đơn đã hủy</p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
              <LineChart className="w-4 h-4 text-amber-600" /> Doanh thu theo ngày
            </h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <RechartsLineChart data={SAMPLE_REVENUE_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#a8a29e" />
              <YAxis tick={{ fontSize: 12 }} stroke="#a8a29e" tickFormatter={formatCurrency} />
              <Tooltip
                formatter={(value: number) => [formatFullCurrency(value), "Doanh thu"]}
                contentStyle={{ borderRadius: 12, border: "1px solid #e7e5e4" }}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#f59e0b"
                strokeWidth={2.5}
                dot={{ fill: "#f59e0b", r: 4 }}
                activeDot={{ r: 6 }}
              />
            </RechartsLineChart>
          </ResponsiveContainer>
        </div>

        {/* Peak Hours Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-amber-600" /> Khung giờ đông khách
            </h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <RechartsBarChart data={SAMPLE_PEAK_HOURS}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="hour" tick={{ fontSize: 10 }} stroke="#a8a29e" />
              <YAxis tick={{ fontSize: 12 }} stroke="#a8a29e" />
              <Tooltip
                formatter={(value: number) => [value, "Đơn hàng"]}
                contentStyle={{ borderRadius: 12, border: "1px solid #e7e5e4" }}
              />
              <Bar dataKey="orders" radius={[4, 4, 0, 0]}>
                {SAMPLE_PEAK_HOURS.map((_, idx) => (
                  <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                ))}
              </Bar>
            </RechartsBarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Items */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-600" /> Top món bán chạy
            </h3>
          </div>
          <div className="space-y-4">
            {SAMPLE_TOP_ITEMS.map((item, idx) => {
              const maxCount = SAMPLE_TOP_ITEMS[0].count;
              const barWidth = (item.count / maxCount) * 100;
              return (
                <div key={item.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="text-sm text-stone-700">{item.name}</span>
                    </div>
                    <span className="text-xs font-medium text-stone-500">{item.count} đơn</span>
                  </div>
                  <div className="w-full bg-stone-100 rounded-full h-2">
                    <div
                      className="bg-amber-500 h-2 rounded-full transition-all"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-stone-400 mt-0.5 text-right">
                    {formatFullCurrency(item.revenue)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-stone-900 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-amber-600" /> Phân bố trạng thái đơn hàng
            </h3>
          </div>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <RechartsPieChart>
                <Pie
                  data={SAMPLE_STATUS_DISTRIBUTION}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {SAMPLE_STATUS_DISTRIBUTION.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number, name: string) => [value, name]}
                  contentStyle={{ borderRadius: 12, border: "1px solid #e7e5e4" }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value: string) => (
                    <span className="text-xs text-stone-600">{value}</span>
                  )}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Summary Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-100">
          <h3 className="text-sm font-bold text-stone-900">Tổng quan nhanh</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-stone-500">Tổng doanh thu</p>
              <p className="text-lg font-bold text-stone-900">{formatFullCurrency(totalRevenue)}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Tổng đơn hàng</p>
              <p className="text-lg font-bold text-stone-900">{totalOrders}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Món đang phục vụ</p>
              <p className="text-lg font-bold text-stone-900">
                {menuItems.filter((m) => m.status === "active").length}
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Đặt bàn đang hoạt động</p>
              <p className="text-lg font-bold text-stone-900">{activeReservations}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}