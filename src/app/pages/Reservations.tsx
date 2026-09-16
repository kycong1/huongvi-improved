import { useState } from "react";
import { Calendar, Clock, Users, Phone, User, MessageSquare, Loader2, CheckCircle2, CreditCard, Banknote, Smartphone, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { useData, Reservation } from "../contexts/DataContext";
import { api } from "../services/api";

const DEPOSIT_PER_PERSON = 100000; // 100,000đ deposit per person for online payment

const GUEST_OPTIONS = [
  { value: "2", label: "2 Người" },
  { value: "3", label: "3 Người" },
  { value: "4", label: "4 Người" },
  { value: "5", label: "5 Người" },
  { value: "6", label: "6 Người" },
  { value: "8", label: "Nhiều hơn 6 người" },
];

const paymentMethods = [
  { id: 'cash', label: 'Thanh toán tại quầy', icon: Banknote, description: 'Thanh toán trực tiếp khi đến nhà hàng' },
  { id: 'vnpay', label: 'VNPay', icon: CreditCard, description: 'Đặt cọc online qua VNPay' },
  { id: 'momo', label: 'Momo', icon: Smartphone, description: 'Đặt cọc online qua Momo' },
  { id: 'transfer', label: 'Chuyển khoản', icon: Wallet, description: 'Đặt cọc online qua chuyển khoản' },
];

const NOTE_MAX_LENGTH = 200;

function getTodayString() {
  const now = new Date();
  return now.toISOString().split("T")[0];
}

export function Reservations() {
  const navigate = useNavigate();
  const [submittedReservation, setSubmittedReservation] = useState<Reservation | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const { addReservation } = useData();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    const formData = new FormData(e.currentTarget);

    const date = formData.get("date") as string;
    const time = formData.get("time") as string;
    const phone = formData.get("phone") as string;
    const guests = Number(formData.get("guests"));

    // Validate phone format (Vietnamese mobile, basic check)
    const phoneDigits = phone.replace(/\s/g, "");
    if (!/^0\d{9,10}$/.test(phoneDigits)) {
      setFormError("Số điện thoại không hợp lệ. Vui lòng nhập số điện thoại Việt Nam (VD: 0912345678).");
      return;
    }

    // Validate opening hours: 10:00 - 22:00 weekdays, 09:00 - 23:00 weekends
    const [hour, minute] = time.split(":").map(Number);
    const selectedDate = new Date(`${date}T00:00:00`);
    const dayOfWeek = selectedDate.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const minHour = isWeekend ? 9 : 10;
    const maxHour = isWeekend ? 23 : 22;
    const totalMinutes = hour * 60 + minute;

    if (totalMinutes < minHour * 60 || totalMinutes >= maxHour * 60) {
      setFormError(
        `Nhà hàng chỉ phục vụ từ ${minHour}:00 đến ${maxHour}:00 vào ${
          isWeekend ? "Thứ 7 - Chủ nhật" : "Thứ 2 - Thứ 6"
        }. Vui lòng chọn giờ khác.`
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // Create reservation with payment method
      const newReservation = await api.createReservation({
        name: formData.get("name") as string,
        phone: phoneDigits,
        date,
        time,
        guests,
        note: note.trim() || undefined,
        payment_method: paymentMethod,
      });

      // If online payment selected, redirect to QR payment page
      if (paymentMethod !== 'cash') {
        const depositAmountNum = guests * DEPOSIT_PER_PERSON;
        const depositAmountDisplay = depositAmountNum.toLocaleString('vi-VN') + 'đ';

        // Generate a local fallback transaction ref in case API fails
        const fallbackTxnRef = `LOCAL-${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}`;
        let transactionRef = fallbackTxnRef;

        try {
          const payment = await api.createPayment({
            reservation_id: newReservation.id,
            amount: depositAmountDisplay,
            payment_method: paymentMethod,
          });
          transactionRef = payment.transaction_ref || fallbackTxnRef;
        } catch {
          // API lỗi — vẫn navigate đến QR với transaction ref local
          // QR là ảnh tĩnh nên vẫn hiển thị được
        }

        // Always navigate to QR page for online payment
        navigate(`/payment/qr`, {
          state: {
            reservationId: newReservation.id,
            transactionRef,
            amount: depositAmountDisplay,
            paymentMethod: paymentMethod,
          },
        });
      } else {
        // Cash payment — show success screen in-page
        setSubmittedReservation(newReservation);
        toast.success("Đặt bàn thành công!", {
          description: `Mã đặt bàn của bạn: ${newReservation.id}`,
        });
      }
    } catch (error: any) {
      toast.error(error.message || "Đặt bàn thất bại");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedReservation(null);
    setNote("");
    setFormError(null);
    setPaymentMethod('cash');
  };

  return (
    <div className="flex flex-col w-full bg-stone-50 min-h-screen">
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2">
        {/* Left Side - Image */}
        <div className="hidden lg:block relative bg-stone-900 h-full min-h-[600px]">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaW5lJTIwZGluaW5nJTIwcmVzdGF1cmFudCUyMGludGVyaW9yfGVufDF8fHx8MTc4MjA1ODE5M3ww&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Restaurant Atmosphere"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-stone-900/80 to-transparent"></div>
          <div className="absolute bottom-16 left-16 max-w-md">
            <h2 className="text-4xl font-serif font-bold text-white mb-4">Trải nghiệm không gian sang trọng</h2>
            <p className="text-stone-300 mb-6">
              Hãy để chúng tôi chuẩn bị cho bạn một bàn tiệc hoàn hảo. Chúng tôi luôn mong muốn mang đến những khoảnh
              khắc đáng nhớ nhất.
            </p>
            <div className="flex items-center gap-2 text-sm text-amber-400">
              <Clock className="w-4 h-4" />
              <span>T2-T6: 10:00–22:00 · T7-CN: 09:00–23:00</span>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="flex items-center justify-center p-8 lg:p-16">
          <div className="w-full max-w-lg bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-stone-100">
            {submittedReservation && paymentMethod === 'cash' ? (
              <div className="text-center py-8">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-serif font-bold text-stone-900 mb-2">Đặt bàn thành công!</h3>
                <p className="text-stone-600 mb-6">
                  Cảm ơn bạn đã lựa chọn Hương Vị. Chúng tôi đã nhận được yêu cầu đặt bàn và sẽ liên hệ sớm nhất để
                  xác nhận.
                </p>
                <div className="bg-stone-50 rounded-xl p-5 text-left text-sm space-y-2 mb-8 border border-stone-100">
                  <div className="flex justify-between">
                    <span className="text-stone-500">Mã đặt bàn</span>
                    <span className="font-mono font-semibold text-amber-600">{submittedReservation.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Ngày & giờ</span>
                    <span className="font-medium text-stone-800">
                      {submittedReservation.date} • {submittedReservation.time}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Số khách</span>
                    <span className="font-medium text-stone-800">{submittedReservation.guests} người</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Trạng thái</span>
                    <span className="font-medium text-amber-600">Chờ xác nhận</span>
                  </div>
                </div>
                <button
                  onClick={resetForm}
                  className="px-8 py-3 bg-stone-900 hover:bg-stone-800 text-white rounded-full font-medium transition-colors"
                >
                  Đặt bàn khác
                </button>
              </div>
            ) : (
              <>
                <div className="mb-8 text-center">
                  <h1 className="text-3xl font-serif font-bold text-stone-900 mb-3">Đặt Bàn</h1>
                  <p className="text-stone-500">Vui lòng điền thông tin để chúng tôi phục vụ bạn tốt nhất.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {formError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
                      {formError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Date */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-amber-600" /> Ngày đến
                      </label>
                      <input
                        type="date"
                        name="date"
                        required
                        min={getTodayString()}
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-colors"
                      />
                    </div>
                    {/* Time */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-amber-600" /> Giờ đến
                      </label>
                      <input
                        type="time"
                        name="time"
                        required
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-colors"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-stone-400 -mt-2">
                    Giờ mở cửa: T2–T6 10:00–22:00 · T7–CN 09:00–23:00
                  </p>

                  {/* Guests */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <Users className="w-4 h-4 text-amber-600" /> Số lượng khách
                    </label>
                    <select
                      name="guests"
                      className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-colors bg-white"
                    >
                      {GUEST_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Payment Method */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-amber-600" /> Phương thức thanh toán
                    </label>
                    <div className="space-y-2">
                      {paymentMethods.map((method) => {
                        const Icon = method.icon;
                        return (
                          <label
                            key={method.id}
                            className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                              paymentMethod === method.id
                                ? 'border-amber-500 bg-amber-50'
                                : 'border-stone-200 hover:border-stone-300'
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
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                              paymentMethod === method.id ? 'border-amber-500' : 'border-stone-300'
                            }`}>
                              {paymentMethod === method.id && (
                                <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                              )}
                            </div>
                            <Icon className={`w-5 h-5 ${
                              paymentMethod === method.id ? 'text-amber-600' : 'text-stone-400'
                            }`} />
                            <div className="flex-1">
                              <div className={`text-sm font-medium ${
                                paymentMethod === method.id ? 'text-amber-900' : 'text-stone-700'
                              }`}>{method.label}</div>
                              <div className="text-xs text-stone-400">{method.description}</div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                    {paymentMethod !== 'cash' && (
                      <p className="text-xs text-amber-600 font-medium mt-1">
                        * Tiền đặt cọc 100.000đ/người sẽ được thanh toán online để giữ chỗ
                      </p>
                    )}
                  </div>

                  <div className="h-px bg-stone-200 my-6"></div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Name */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                        <User className="w-4 h-4 text-amber-600" /> Họ và tên
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        minLength={2}
                        placeholder="Nguyễn Văn A"
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-colors"
                      />
                    </div>
                    {/* Phone */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-stone-700 flex items-center gap-2">
                        <Phone className="w-4 h-4 text-amber-600" /> Số điện thoại
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        placeholder="0912 345 678"
                        className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Note */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-stone-700 flex items-center gap-2 justify-between">
                      <span className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-amber-600" /> Ghi chú (Nếu có)
                      </span>
                      <span className="text-xs text-stone-400 font-normal">
                        {note.length}/{NOTE_MAX_LENGTH}
                      </span>
                    </label>
                    <textarea
                      name="note"
                      rows={3}
                      maxLength={NOTE_MAX_LENGTH}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Ví dụ: Ghế trẻ em, Dị ứng đậu phộng, Kỷ niệm sinh nhật..."
                      className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-colors resize-none"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-amber-600 hover:bg-amber-700 disabled:bg-amber-400 disabled:cursor-not-allowed text-white font-medium py-4 rounded-xl transition-colors shadow-lg shadow-amber-600/20 flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" /> Đang xử lý...
                      </>
                    ) : (
                      paymentMethod !== 'cash' ? "Tiến hành đặt cọc" : "Xác Nhận Đặt Bàn"
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}