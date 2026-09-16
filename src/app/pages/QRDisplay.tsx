import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router";
import { CreditCard, Smartphone, Wallet, Clock, Copy, Check, Loader2, CheckCircle2, XCircle, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { api } from "../services/api";

interface PaymentState {
  reservationId: string;
  amount: string;
  paymentMethod: string;
  transactionRef: string;
}

const BANK_INFO = {
  bank: 'Vietcombank',
  accountNumber: '0123 4567 8901',
  accountName: 'HƯƠNG VỊ RESTAURANT',
};

const PAYMENT_TIMEOUT = 15 * 60;

export function QRDisplay() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as PaymentState | null;
  const [status, setStatus] = useState<'pending' | 'success' | 'expired'>('pending');
  const [timeLeft, setTimeLeft] = useState(PAYMENT_TIMEOUT);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const checkRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setStatus('expired');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (status !== 'pending' || !state) return;
    
    let attempts = 0;
    const maxAttempts = 120; // 6 minutes max polling
    
    const checkPaymentStatus = async () => {
      attempts++;
      try {
        const result = await api.getPaymentStatus(state.reservationId);
        console.log('Payment status check:', result);
        if (result.payment_status === 'paid') {
          setStatus('success');
          toast.success("Thanh toán đã được xác nhận!");
          if (checkRef.current) clearInterval(checkRef.current);
        } else if (attempts >= maxAttempts) {
          if (checkRef.current) clearInterval(checkRef.current);
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
        // Don't stop polling on error, keep trying
      }
    };
    
    // Initial check
    checkPaymentStatus();
    
    // Then poll every 3 seconds
    checkRef.current = setInterval(checkPaymentStatus, 3000);
    
    return () => { 
      if (checkRef.current) clearInterval(checkRef.current); 
    };
  }, [status, state]);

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
    if (!state) return;
    try {
      const result = await api.getPaymentStatus(state.reservationId);
      console.log('Manual check payment status:', result);
      if (result.payment_status === 'paid') {
        setStatus('success');
        toast.success("Thanh toán đã được xác nhận!");
      } else {
        toast.info("Chưa nhận được xác nhận. Vui lòng đợi admin duyệt.");
      }
    } catch (error) {
      console.error('Error checking payment:', error);
      toast.error("Lỗi kiểm tra thanh toán");
    }
  };

  if (!state) {
    navigate('/reservations');
    return null;
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const methodLabel: Record<string, string> = {
    vnpay: 'VNPay', momo: 'Momo', transfer: 'Chuyển khoản'
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white flex flex-col items-center justify-center p-4">
      {status === 'success' ? (
        <div className="text-center max-w-md w-full bg-white rounded-3xl shadow-lg p-10">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-stone-900 mb-2">Thanh toán thành công!</h2>
          <p className="text-stone-500 mb-2">Đặt bàn {state.reservationId}</p>
          <p className="text-green-600 font-medium mb-8">Đã xác nhận thanh toán</p>
          <button onClick={() => navigate('/profile')} className="w-full bg-amber-600 text-white py-3 rounded-xl font-medium">Quản lý đặt bàn</button>
        </div>
      ) : status === 'expired' ? (
        <div className="text-center max-w-md w-full bg-white rounded-3xl shadow-lg p-10">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-stone-900 mb-2">Hết thời gian</h2>
          <p className="text-stone-500 mb-8">Vui lòng đặt bàn lại và thực hiện thanh toán.</p>
          <button onClick={() => navigate('/reservations')} className="w-full bg-amber-600 text-white py-3 rounded-xl font-medium">Đặt bàn lại</button>
        </div>
      ) : (
        <div className="max-w-md w-full">
          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-stone-900">Quét mã QR để thanh toán</h1>
            <p className="text-sm text-stone-500 mt-1">{methodLabel[state.paymentMethod] || state.paymentMethod}</p>
          </div>

          {/* Countdown */}
          <div className="flex items-center justify-center gap-2 mb-6 text-stone-600">
            <Clock className="w-4 h-4" />
            <span className="text-sm">Còn lại: </span>
            <span className={`font-mono text-xl font-bold ${timeLeft < 120 ? 'text-red-600 animate-pulse' : 'text-stone-900'}`}>
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
          </div>

          {/* QR Code */}
          <div className="bg-white rounded-3xl shadow-xl p-8 mb-6 text-center border border-stone-100">
            <div className="w-64 h-64 mx-auto mb-4">
              <img
                src="/image/z8064283315306_c4627d252ae23402e005aef40fbfab35.jpg"
                alt="QR thanh toán"
                className="w-full h-full object-contain"
                onError={(e) => {
                  const img = e.currentTarget;
                  img.onerror = null;
                  img.src =
                    'data:image/svg+xml;charset=utf-8,' +
                    encodeURIComponent(
                      `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="#f5f5f5"/><text x="100" y="100" text-anchor="middle" dy=".3em" font-size="14" fill="#9ca3af">QR Code không tải được</text></svg>`
                    );
                }}
              />
            </div>
            <p className="text-sm font-medium text-stone-700">Quét mã QR bằng app ngân hàng</p>
          </div>

          {/* Bank Info */}
          <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-5 mb-6 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-stone-500">Ngân hàng</span>
              <span className="text-sm font-medium">{BANK_INFO.bank}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-stone-500">Số tài khoản</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold">{BANK_INFO.accountNumber}</span>
                <button onClick={() => handleCopy(BANK_INFO.accountNumber, 'acc')} className="text-amber-600 hover:text-amber-700">
                  {copiedField === 'acc' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-stone-500">Chủ tài khoản</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{BANK_INFO.accountName}</span>
                <button onClick={() => handleCopy(BANK_INFO.accountName, 'name')} className="text-amber-600 hover:text-amber-700">
                  {copiedField === 'name' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-stone-100">
              <span className="text-sm text-stone-500">Số tiền</span>
              <span className="text-lg font-bold text-amber-600">{state.amount}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-stone-500">Nội dung CK</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-mono font-bold">COC {state.reservationId}</span>
                <button onClick={() => handleCopy(`COC ${state.reservationId}`, 'content')} className="text-amber-600 hover:text-amber-700">
                  {copiedField === 'content' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Pending notice */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 text-center">
            <Loader2 className="w-5 h-5 text-amber-600 animate-spin mx-auto mb-2" />
            <p className="text-sm font-medium text-amber-800">Đang chờ xác nhận thanh toán</p>
            <p className="text-xs text-amber-600 mt-1">Admin sẽ xác nhận sau khi nhận được tiền</p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={() => navigate('/reservations')} className="flex-1 py-3 bg-white border border-stone-200 rounded-xl text-sm font-medium hover:bg-stone-50">
              Quay lại
            </button>
            <button onClick={handleCheckPayment} className="flex-1 py-3 bg-amber-600 text-white rounded-xl text-sm font-medium hover:bg-amber-700">
              Kiểm tra xác nhận
            </button>
          </div>
        </div>
      )}
    </div>
  );
}