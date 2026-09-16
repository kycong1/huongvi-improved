import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import { Loader2, CheckCircle2, XCircle, CreditCard, Smartphone, Wallet, Clock, Copy, Check, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { api } from "../services/api";

interface PaymentState {
  reservationId: string;
  paymentUrl: string;
  transactionRef: string;
  amount: string;
  paymentMethod: string;
  isReservation?: boolean;
}

const paymentMethodIcons: Record<string, any> = {
  vnpay: CreditCard,
  momo: Smartphone,
  transfer: Wallet,
};

const paymentMethodNames: Record<string, string> = {
  vnpay: 'VNPay',
  momo: 'Momo',
  transfer: 'Chuyển khoản ngân hàng',
};

// Bank info for transfer
const BANK_INFO = {
  bank: 'Ngân hàng TMCP Ngoại thương Việt Nam (Vietcombank)',
  accountNumber: '0123 4567 8901',
  accountName: 'HƯƠNG VỊ RESTAURANT',
  branch: 'Chi nhánh Hà Nội',
};

const PAYMENT_TIMEOUT = 15 * 60; // 15 minutes in seconds

export function PaymentProcessing() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as PaymentState | null;
  const [status, setStatus] = useState<'processing' | 'success' | 'failed' | 'pending_confirm'>('processing');
  const [timeLeft, setTimeLeft] = useState(PAYMENT_TIMEOUT);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const checkIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Countdown timer
  useEffect(() => {
    if (status !== 'processing' && status !== 'pending_confirm') return;
    
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [status]);

  // Handle timeout
  useEffect(() => {
    if (timeLeft <= 0 && (status === 'processing' || status === 'pending_confirm')) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setStatus('failed');
      toast.error("Hết thời gian thanh toán");
    }
  }, [timeLeft, status]);

  // Poll for payment confirmation from admin
  useEffect(() => {
    if (status !== 'pending_confirm') return;

    checkIntervalRef.current = setInterval(async () => {
      try {
        const result = await api.getPaymentStatus(state!.reservationId);
        if (result.payment_status === 'paid') {
          setStatus('success');
          if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
        }
      } catch (e) {
        // ignore poll errors
      }
    }, 3000);

    return () => {
      if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
    };
  }, [status, state]);

  // After showing QR for a moment, switch to "pending_confirm" mode
  useEffect(() => {
    if (status !== 'processing') return;
    
    const timer = setTimeout(() => {
      setStatus('pending_confirm');
    }, 100);

    return () => clearTimeout(timer);
  }, [status]);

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

  const handleCheckPayment = async () => {
    try {
      const result = await api.getPaymentStatus(state!.reservationId);
      if (result.payment_status === 'paid') {
        setStatus('success');
        toast.success("Thanh toán đã được xác nhận!");
      } else {
        toast.info("Chưa nhận được xác nhận thanh toán. Vui lòng đợi admin duyệt.");
      }
    } catch {
      toast.error("Lỗi kiểm tra thanh toán");
    }
  };

  if (!state) {
    return null;
  }

  const PaymentIcon = paymentMethodIcons[state.paymentMethod] || CreditCard;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timePercent = (timeLeft / PAYMENT_TIMEOUT) * 100;

  // Generate mock QR code URL (using API to generate, or placeholder)
  const qrContent = `${BANK_INFO.bank}|${BANK_INFO.accountNumber}|${BANK_INFO.accountName}|${state.amount}|${state.reservationId}`;

  return (
    <div className="flex flex-col w-full bg-stone-50 min-h-screen py-12">
      <div className="max-w-lg mx-auto px-4 w-full">
        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-6 md:p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-50 flex items-center justify-center">
              <PaymentIcon className="w-8 h-8 text-amber-600" />
            </div>
            <h2 className="text-2xl font-bold text-stone-900 mb-1">Thanh toán đặt cọc</h2>
            <p className="text-sm text-stone-500">
              {paymentMethodNames[state.paymentMethod] || state.paymentMethod}
            </p>
          </div>

          {/* Order Info */}
          <div className="bg-stone-50 rounded-lg p-4 mb-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-stone-500">Mã đặt bàn</span>
              <span className="font-mono font-medium">{state.reservationId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-stone-500">Mã giao dịch</span>
              <span className="font-mono text-xs text-stone-600">{state.transactionRef}</span>
            </div>
            <div className="flex justify-between text-sm border-t border-stone-200 pt-2">
              <span className="text-stone-700 font-medium">Số tiền cọc</span>
              <span className="font-bold text-lg text-amber-600">{state.amount}</span>
            </div>
          </div>

          {/* Countdown Timer */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-stone-700 flex items-center gap-1">
                <Clock className="w-4 h-4 text-amber-600" />
                Thời gian chuyển khoản
              </span>
              <span className={`font-mono text-lg font-bold ${
                timeLeft < 120 ? 'text-red-600 animate-pulse' : 'text-stone-900'
              }`}>
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </span>
            </div>
            <div className="w-full bg-stone-100 rounded-full h-2.5 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ${
                  timeLeft < 120 ? 'bg-red-500' : timeLeft < 300 ? 'bg-amber-500' : 'bg-amber-600'
                }`}
                style={{ width: `${timePercent}%` }}
              />
            </div>
          </div>

          {/* QR Code Section - luôn hiển thị */}
          <div className="text-center mb-6 bg-amber-50/30 rounded-xl p-4">
            <div className="inline-block bg-white border-2 border-amber-200 rounded-xl p-4 mb-3 shadow-sm">
              <div className="w-56 h-56 relative mx-auto">
                <img
                  src="/image/z8064283315306_c4627d252ae23402e005aef40fbfab35.jpg"
                  alt="Mã QR thanh toán"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.onerror = null;
                    target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="white"/><text x="100" y="100" text-anchor="middle" dy=".3em" font-size="12" fill="%23999">QR Code không tải được</text></svg>';
                  }}
                />
              </div>
            </div>
            <p className="text-sm font-medium text-stone-700">Quét mã QR bằng ứng dụng ngân hàng để chuyển khoản</p>
          </div>

          {/* Bank Transfer Info */}
          {state.paymentMethod === 'transfer' && (
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-6 space-y-3">
              <h4 className="text-sm font-bold text-blue-900">Thông tin chuyển khoản:</h4>
              
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-blue-700">Ngân hàng</p>
                    <p className="text-sm font-medium text-blue-900">{BANK_INFO.bank}</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs text-blue-700">Số tài khoản</p>
                  <p className="text-sm font-bold text-blue-900">{BANK_INFO.accountNumber}</p>
                </div>
                <button
                  onClick={() => handleCopy(BANK_INFO.accountNumber, 'account')}
                  className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                >
                  {copiedField === 'account' ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-blue-600" />
                  )}
                </button>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs text-blue-700">Chủ tài khoản</p>
                  <p className="text-sm font-medium text-blue-900">{BANK_INFO.accountName}</p>
                </div>
                <button
                  onClick={() => handleCopy(BANK_INFO.accountName, 'name')}
                  className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                >
                  {copiedField === 'name' ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-blue-600" />
                  )}
                </button>
              </div>

              <div className="pt-2 border-t border-blue-200">
                <p className="text-xs text-blue-700">
                  <span className="font-medium">Nội dung CK:</span> 
                  <span className="font-mono font-bold text-blue-900 ml-1">COC {state.reservationId}</span>
                </p>
                <button
                  onClick={() => handleCopy(`COC ${state.reservationId}`, 'content')}
                  className="mt-1 text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  {copiedField === 'content' ? (
                    <><Check className="w-3 h-3" /> Đã sao chép</>
                  ) : (
                    <><Copy className="w-3 h-3" /> Sao chép nội dung</>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* VNPay / Momo */}
          {(state.paymentMethod === 'vnpay' || state.paymentMethod === 'momo') && (
            <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 mb-6 text-center">
              <p className="text-sm text-amber-800 mb-2">
                Quét mã QR bên trên bằng ứng dụng <strong>{paymentMethodNames[state.paymentMethod]}</strong>
              </p>
              <p className="text-xs text-amber-600">
                Hoặc chuyển khoản đến tài khoản ngân hàng bên dưới
              </p>
            </div>
          )}

          {/* Pending Confirmation Section - always show QR above + confirmation message below */}
          {status === 'pending_confirm' && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Loader2 className="w-4 h-4 text-amber-600 animate-spin" />
                <p className="text-sm font-medium text-amber-800">Đang chờ xác nhận thanh toán</p>
              </div>
              <p className="text-xs text-amber-600">
                Vui lòng chuyển khoản theo thông tin bên trên. Admin sẽ xác nhận sau khi nhận được tiền.
                Trang này sẽ tự động kiểm tra và cập nhật khi được xác nhận.
              </p>
            </div>
          )}

          {/* Success */}
          {status === 'success' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-center">
              <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto mb-2" />
              <h3 className="text-lg font-bold text-green-900 mb-1">Đã xác nhận thanh toán!</h3>
              <p className="text-sm text-green-700">
                Đặt bàn {state.reservationId} đã được thanh toán thành công.
              </p>
            </div>
          )}

          {/* Failed */}
          {status === 'failed' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-center">
              <XCircle className="w-10 h-10 text-red-600 mx-auto mb-2" />
              <h3 className="text-lg font-bold text-red-900 mb-1">Hết thời gian thanh toán</h3>
              <p className="text-sm text-red-700">
                Vui lòng đặt bàn lại và thực hiện thanh toán trong thời gian quy định.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col gap-3">
            {status === 'pending_confirm' && (
              <button
                onClick={handleCheckPayment}
                className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-medium transition-colors"
              >
                Kiểm tra xác nhận thanh toán
              </button>
            )}
            
            <div className="flex gap-3">
              {status !== 'success' && (
                <button
                  onClick={() => navigate('/reservations')}
                  className="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl font-medium transition-colors text-sm"
                >
                  Quay lại
                </button>
              )}
              <button
                onClick={() => navigate('/profile')}
                className={`${status === 'success' ? 'flex-1' : 'flex-1'} py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl font-medium transition-colors text-sm`}
              >
                Quản lý đặt bàn
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}