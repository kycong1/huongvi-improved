import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import {
  Trash2, Plus, Minus, ShoppingBag, ArrowRight, CreditCard, Banknote, Smartphone, Wallet,
} from "lucide-react";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../services/api";
import { toast } from "sonner";
import { CartPaymentPanel, CreatedOrder, BANK_INFO, QR_IMAGE } from "../components/CartPaymentPanel";

const API_BASE = 'http://localhost:3003';
function imageUrl(src: string | undefined | null) {
  if (!src) return '';
  if (src.startsWith('http://') || src.startsWith('https://')) return src;
  return `${API_BASE}${src}`;
}

const PAYMENT_METHODS = [
  { id: 'cash', label: 'Thanh toán tại quầy', icon: Banknote, description: 'Thanh toán trực tiếp khi nhận món' },
  { id: 'vnpay', label: 'VNPay', icon: CreditCard, description: 'Thanh toán online qua VNPay' },
  { id: 'momo', label: 'Momo', icon: Smartphone, description: 'Thanh toán online qua Momo' },
  { id: 'transfer', label: 'Chuyển khoản', icon: Wallet, description: 'Chuyển khoản ngân hàng' },
];

export function Cart() {
  const { items, removeFromCart, updateQuantity, clearCart, totalPrice } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("transfer");
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [customerInfo, setCustomerInfo] = useState({
    name: user?.email || "",
    phone: "",
    email: user?.email || "",
    note: "",
  });

  const handleCopy = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      toast.success("Đã sao chép");
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error("Không thể sao chép");
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerInfo.name || !customerInfo.phone) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    setIsCheckingOut(true);

    try {
      const isOnline = paymentMethod !== "cash";

      const orderData = {
        customer_name: customerInfo.name,
        customer_phone: customerInfo.phone,
        customer_email: customerInfo.email,
        items: items.map((item) => ({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
          price: item.price,
          note: item.note,
        })),
        payment_method: isOnline ? "transfer" : "cash",
        note: customerInfo.note,
        user_id: user?.id ?? null,
      };

      const order = await api.createOrder(orderData);

      if (!isOnline) {
        toast.success("Đặt hàng thành công!", {
          description: `Mã đơn hàng: ${order.id}`,
        });
        clearCart();
        navigate("/profile");
        return;
      }

      // Thanh toán online — hiển thị trang thanh toán ngay tại giỏ hàng
      const transactionRef = `ORD-${order.id}-${Date.now().toString().slice(-6)}`;
      setCreatedOrder({
        id: order.id,
        transactionRef,
        amount: order.total_amount || totalPrice,
      });
      clearCart();
      toast.success("Đặt hàng thành công! Vui lòng hoàn tất thanh toán.", {
        description: `Mã đơn hàng: ${order.id}`,
      });
    } catch (error: any) {
      toast.error(error.message || "Đặt hàng thất bại");
    } finally {
      setIsCheckingOut(false);
    }
  };

  // Panel thanh toán hiển thị ngay tại giỏ hàng sau khi đặt hàng online
  if (createdOrder) {
    return (
      <CartPaymentPanel
        order={createdOrder}
        copiedField={copiedField}
        onCopy={handleCopy}
        onContinueShopping={() => navigate("/menu")}
        onViewOrder={() => navigate("/profile")}
      />
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col w-full bg-stone-50 min-h-screen items-center justify-center py-20 px-4">
        <ShoppingBag className="w-24 h-24 text-stone-300 mb-6" />
        <h2 className="text-3xl font-serif font-bold text-stone-900 mb-4">Giỏ hàng trống</h2>
        <p className="text-stone-500 mb-8 text-center">
          Bạn chưa có món ăn nào trong giỏ hàng.<br />
          Hãy khám phá thực đơn và thêm món ăn yêu thích!
        </p>
        <NavLink
          to="/menu"
          className="inline-flex items-center gap-2 px-8 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-full font-medium transition-colors"
        >
          Xem thực đơn <ArrowRight className="w-4 h-4" />
        </NavLink>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full bg-stone-50 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 w-full">
        <h1 className="text-4xl font-serif font-bold text-stone-900 mb-8 text-center">
          Giỏ Hàng
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.menu_item_id}
                className="bg-white rounded-2xl p-4 shadow-sm border border-stone-100 flex gap-4"
              >
                <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-stone-100">
                  <img
                    src={imageUrl(item.image)}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg==`;
                    }}
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-stone-900 mb-1">{item.name}</h3>
                  <p className="text-amber-600 font-bold mb-3">{item.price}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.menu_item_id, item.quantity - 1)}
                        className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.menu_item_id, item.quantity + 1)}
                        className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.menu_item_id)}
                      className="text-stone-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 sticky top-24">
              <h3 className="text-xl font-bold text-stone-900 mb-4">Thông tin đặt hàng</h3>
              
              <form onSubmit={handleCheckout} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-stone-700 block mb-2">
                    Họ và tên *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerInfo.name}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-stone-700 block mb-2">
                    Số điện thoại *
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-stone-700 block mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={customerInfo.email}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-stone-700 block mb-2">
                    Ghi chú
                  </label>
                  <textarea
                    value={customerInfo.note}
                    onChange={(e) => setCustomerInfo({ ...customerInfo, note: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm resize-none"
                  />
                </div>

                <div className="border-t border-stone-200 pt-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-stone-600">Tạm tính</span>
                    <span className="font-medium">{totalPrice}</span>
                  </div>
                  <div className="flex justify-between mb-4">
                    <span className="text-lg font-bold text-stone-900">Tổng cộng</span>
                    <span className="text-lg font-bold text-amber-600">{totalPrice}</span>
                  </div>
                </div>

                {/* Phương thức thanh toán */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-amber-600" /> Phương thức thanh toán
                  </label>
                  <div className="space-y-2">
                    {PAYMENT_METHODS.map((method) => {
                      const Icon = method.icon;
                      return (
                        <label
                          key={method.id}
                          className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                            paymentMethod === method.id
                              ? "border-amber-500 bg-amber-50"
                              : "border-stone-200 hover:border-stone-300"
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={method.id}
                            checked={paymentMethod === method.id}
                            onChange={(e) => setPaymentMethod(e.target.value)}
                            className="sr-only"
                          />
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                              paymentMethod === method.id ? "border-amber-500" : "border-stone-300"
                            }`}
                          >
                            {paymentMethod === method.id && (
                              <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                            )}
                          </div>
                          <Icon
                            className={`w-5 h-5 ${
                              paymentMethod === method.id ? "text-amber-600" : "text-stone-400"
                            }`}
                          />
                          <div className="flex-1">
                            <div
                              className={`text-sm font-medium ${
                                paymentMethod === method.id ? "text-amber-900" : "text-stone-700"
                              }`}
                            >
                              {method.label}
                            </div>
                            <div className="text-xs text-stone-400">{method.description}</div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Trang thanh toán luôn hiển thị ngay tại giỏ hàng */}
                {paymentMethod !== "cash" ? (
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 space-y-3">
                    <div className="text-center mb-1">
                      <div className="inline-block bg-white border-2 border-amber-200 rounded-xl p-3 mb-2 shadow-sm">
                        <div className="w-24 h-24 relative mx-auto">
                          <img
                            src={QR_IMAGE}
                            alt="Mã QR thanh toán"
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              const target = e.currentTarget;
                              target.onerror = null;
                              target.src =
                                "data:image/svg+xml;charset=utf-8," +
                                encodeURIComponent(
                                  '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 200 200"><rect width="200" height="200" fill="#f5f5f5"/><text x="100" y="100" text-anchor="middle" dy=".3em" font-size="14" fill="#9ca3af">QR Code</text></svg>'
                                );
                            }}
                          />
                        </div>
                      </div>
                      <p className="text-xs font-medium text-stone-700">
                        Quét mã QR bằng ứng dụng ngân hàng để chuyển khoản
                      </p>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-blue-700">Ngân hàng</span>
                      <span className="text-xs font-medium text-blue-900">{BANK_INFO.bank}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-blue-700">Số tài khoản</span>
                      <span className="text-xs font-bold text-blue-900">{BANK_INFO.accountNumber}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-blue-700">Chủ tài khoản</span>
                      <span className="text-xs font-medium text-blue-900">{BANK_INFO.accountName}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-blue-700">Nội dung CK</span>
                      <span className="text-xs font-mono font-bold text-blue-900">COC ...</span>
                    </div>
                    <p className="text-[10px] text-blue-400">
                      Mã chuyển khoản sẽ hiển thị sau khi đặt hàng thành công.
                    </p>
                  </div>
                ) : (
                  <div className="bg-stone-50 border border-stone-200 rounded-lg p-3">
                    <p className="text-xs text-stone-600">
                      Bạn sẽ thanh toán trực tiếp tại quầy khi nhận món.
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isCheckingOut}
                  className="w-full bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {isCheckingOut
                    ? "Đang xử lý..."
                    : paymentMethod === "cash"
                    ? "Đặt hàng"
                    : "Đặt hàng & thanh toán"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}