import { useState, useEffect } from "react";
import { X, Clock, CheckCircle2, XCircle, Package, ChefHat, Truck, User, Phone, Mail, MapPin, FileText, CreditCard } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../../services/api";
import { ImageWithFallback } from "../figma/ImageWithFallback";

interface OrderItem {
  id: number;
  order_id: string;
  menu_item_id: number;
  quantity: number;
  price: string;
  note?: string;
  name: string;
  image: string;
}

interface OrderDetail {
  order: {
    id: string;
    user_id: number | null;
    customer_name: string;
    customer_phone: string;
    customer_email: string | null;
    total_amount: string;
    status: string;
    payment_method: string;
    note: string | null;
    created_at: string;
    updated_at: string;
    user_email: string | null;
  };
  items: OrderItem[];
}

const STATUS_TIMELINE = [
  { key: "pending", label: "Chờ xác nhận", icon: Clock, color: "text-amber-600" },
  { key: "confirmed", label: "Đã xác nhận", icon: CheckCircle2, color: "text-blue-600" },
  { key: "preparing", label: "Đang chuẩn bị", icon: ChefHat, color: "text-purple-600" },
  { key: "ready", label: "Sẵn sàng", icon: Package, color: "text-green-600" },
  { key: "delivered", label: "Đã giao", icon: Truck, color: "text-stone-600" },
];

const PAYMENT_LABELS: Record<string, string> = {
  cash: "Tiền mặt",
  card: "Thẻ ngân hàng",
  transfer: "Chuyển khoản",
};

interface Props {
  orderId: string | null;
  onClose: () => void;
  onStatusUpdate: (id: string, status: string) => void;
}

export function OrderDetailModal({ orderId, onClose, onStatusUpdate }: Props) {
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    setLoading(true);
    api.getOrder(orderId)
      .then(setDetail)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [orderId]);

  const currentStatusIndex = detail
    ? STATUS_TIMELINE.findIndex((s) => s.key === detail.order.status)
    : -1;

  const formatPrice = (price: string) => {
    const num = parseFloat(price.replace(/\./g, "").replace("đ", ""));
    return num.toLocaleString("vi-VN") + "đ";
  };

  const calcSubtotal = (item: OrderItem) => {
    const price = parseFloat(item.price.replace(/\./g, "").replace("đ", ""));
    return (price * item.quantity).toLocaleString("vi-VN") + "đ";
  };

  return (
    <AnimatePresence>
      {orderId && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between z-10">
              <div>
                <h3 className="font-bold text-stone-900 text-lg">Chi tiết đơn hàng</h3>
                {detail && (
                  <p className="text-xs text-stone-500 font-mono mt-0.5">{detail.order.id}</p>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-stone-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-stone-500" />
              </button>
            </div>

            {loading ? (
              <div className="p-12 text-center text-stone-400">Đang tải...</div>
            ) : !detail ? (
              <div className="p-12 text-center text-stone-400">Không tìm thấy đơn hàng</div>
            ) : (
              <div className="p-6 space-y-8">
                {/* Status Timeline */}
                <div>
                  <h4 className="text-sm font-semibold text-stone-700 mb-4 flex items-center gap-2">
                    <Clock className="w-4 h-4" /> Trạng thái
                  </h4>
                  <div className="flex items-start gap-0">
                    {STATUS_TIMELINE.map((step, idx) => {
                      const isCompleted = idx <= currentStatusIndex;
                      const isCurrent = idx === currentStatusIndex;
                      const Icon = step.icon;
                      return (
                        <div key={step.key} className="flex-1 relative">
                          <div className="flex flex-col items-center">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center z-10 transition-colors ${
                                isCompleted
                                  ? "bg-amber-600 text-white"
                                  : "bg-stone-100 text-stone-400"
                              } ${isCurrent ? "ring-2 ring-amber-300 ring-offset-2" : ""}`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <p
                              className={`text-[10px] mt-1.5 text-center leading-tight max-w-[80px] ${
                                isCompleted ? "text-amber-700 font-medium" : "text-stone-400"
                              }`}
                            >
                              {step.label}
                            </p>
                          </div>
                          {idx < STATUS_TIMELINE.length - 1 && (
                            <div
                              className={`absolute top-4 left-[calc(50%+16px)] right-[calc(50%-16px)] h-0.5 -translate-y-1/2 ${
                                idx < currentStatusIndex ? "bg-amber-600" : "bg-stone-200"
                              }`}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Customer Info */}
                <div className="bg-stone-50 rounded-xl p-5">
                  <h4 className="text-sm font-semibold text-stone-700 mb-3 flex items-center gap-2">
                    <User className="w-4 h-4" /> Thông tin khách hàng
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2 text-stone-600">
                      <User className="w-4 h-4 text-stone-400" />
                      <span>{detail.order.customer_name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-stone-600">
                      <Phone className="w-4 h-4 text-stone-400" />
                      <span>{detail.order.customer_phone}</span>
                    </div>
                    {detail.order.customer_email && (
                      <div className="flex items-center gap-2 text-stone-600 col-span-2">
                        <Mail className="w-4 h-4 text-stone-400" />
                        <span>{detail.order.customer_email}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-stone-600">
                      <CreditCard className="w-4 h-4 text-stone-400" />
                      <span>{PAYMENT_LABELS[detail.order.payment_method] || detail.order.payment_method}</span>
                    </div>
                    <div className="flex items-center gap-2 text-stone-600">
                      <FileText className="w-4 h-4 text-stone-400" />
                      <span className="text-xs text-stone-500">
                        {new Date(detail.order.created_at).toLocaleString("vi-VN")}
                      </span>
                    </div>
                  </div>
                  {detail.order.note && (
                    <div className="mt-3 pt-3 border-t border-stone-200 text-sm text-stone-600">
                      <span className="font-medium text-stone-700">Ghi chú:</span> {detail.order.note}
                    </div>
                  )}
                </div>

                {/* Order Items */}
                <div>
                  <h4 className="text-sm font-semibold text-stone-700 mb-3">Món đã đặt</h4>
                  <div className="space-y-3">
                    {detail.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-4 bg-white border border-stone-200 rounded-xl p-3"
                      >
                        <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-stone-100">
                          <ImageWithFallback
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-stone-900 text-sm truncate">{item.name}</p>
                          <div className="flex items-center gap-3 mt-1 text-xs text-stone-500">
                            <span>{formatPrice(item.price)}</span>
                            <span>× {item.quantity}</span>
                            {item.note && <span className="text-amber-600 truncate">📝 {item.note}</span>}
                          </div>
                        </div>
                        <div className="text-sm font-semibold text-stone-900 flex-shrink-0">
                          {calcSubtotal(item)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Total */}
                <div className="border-t border-stone-200 pt-4 flex justify-between items-center">
                  <span className="text-sm font-medium text-stone-600">Tổng cộng</span>
                  <span className="text-xl font-bold text-amber-700">{detail.order.total_amount}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  {detail.order.status === "pending" && (
                    <>
                      <button
                        onClick={() => onStatusUpdate(detail.order.id, "confirmed")}
                        className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                      >
                        Xác nhận đơn
                      </button>
                      <button
                        onClick={() => onStatusUpdate(detail.order.id, "cancelled")}
                        className="flex-1 px-4 py-2.5 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors"
                      >
                        Hủy đơn
                      </button>
                    </>
                  )}
                  {detail.order.status === "confirmed" && (
                    <button
                      onClick={() => onStatusUpdate(detail.order.id, "preparing")}
                      className="flex-1 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      Bắt đầu chuẩn bị
                    </button>
                  )}
                  {detail.order.status === "preparing" && (
                    <button
                      onClick={() => onStatusUpdate(detail.order.id, "ready")}
                      className="flex-1 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                      Hoàn thành
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}