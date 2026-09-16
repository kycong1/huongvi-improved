import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, NavLink } from "react-router";
import { CheckCircle2, XCircle, Loader2, ArrowRight } from "lucide-react";
import { api } from "../services/api";

export function PaymentResult() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [verifying, setVerifying] = useState(true);
  const [paymentInfo, setPaymentInfo] = useState<any>(null);
  const [error, setError] = useState('');

  const reservationId = searchParams.get('reservationId');
  const status = searchParams.get('status');
  const txnRef = searchParams.get('txnRef');

  useEffect(() => {
    if (!reservationId) {
      navigate('/');
      return;
    }

    const verifyPayment = async () => {
      try {
        const result = await api.getPaymentStatus(reservationId);
        setPaymentInfo(result);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setVerifying(false);
      }
    };

    verifyPayment();
  }, [reservationId, navigate]);

  if (!reservationId) {
    return null;
  }

  const isSuccess = status === 'success';

  return (
    <div className="flex flex-col w-full bg-stone-50 min-h-screen items-center justify-center py-20 px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-8 max-w-md w-full text-center">
        {verifying ? (
          <>
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-amber-50 flex items-center justify-center">
              <Loader2 className="w-10 h-10 text-amber-600 animate-spin" />
            </div>
            <h2 className="text-2xl font-bold text-stone-900 mb-2">Đang xác nhận thanh toán</h2>
            <p className="text-stone-500">Vui lòng đợi trong giây lát...</p>
          </>
        ) : isSuccess ? (
          <>
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-50 flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-stone-900 mb-2">Thanh toán thành công!</h2>
            <p className="text-stone-500 mb-6">
              Đặt bàn <span className="font-medium text-stone-900">{reservationId}</span> đã được thanh toán thành công.
            </p>
            {txnRef && (
              <div className="bg-stone-50 rounded-lg p-3 mb-6">
                <div className="text-sm text-stone-500">Mã giao dịch</div>
                <div className="font-mono text-sm text-stone-900">{txnRef}</div>
              </div>
            )}
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => navigate('/profile')}
                className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition-colors"
              >
                Xem đơn hàng
              </button>
              <NavLink
                to="/menu"
                className="px-6 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg font-medium transition-colors"
              >
                Tiếp tục mua sắm
              </NavLink>
            </div>
          </>
        ) : (
          <>
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-50 flex items-center justify-center">
              <XCircle className="w-10 h-10 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-stone-900 mb-2">Thanh toán thất bại</h2>
            <p className="text-stone-500 mb-2">
              Đặt bàn <span className="font-medium text-stone-900">{reservationId}</span> chưa được thanh toán.
            </p>
            <p className="text-sm text-stone-400 mb-6">
              {error || 'Vui lòng thử lại hoặc chọn phương thức thanh toán khác.'}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => navigate('/profile')}
                className="px-6 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg font-medium transition-colors"
              >
                Quản lý đơn hàng
              </button>
              <NavLink
                to="/reservations"
                className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition-colors flex items-center gap-1"
              >
                Thử lại <ArrowRight className="w-4 h-4" />
              </NavLink>
            </div>
          </>
        )}
      </div>
    </div>
  );
}