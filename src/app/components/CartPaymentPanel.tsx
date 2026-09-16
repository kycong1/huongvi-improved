import { CheckCircle2, Copy, Check, Loader2 } from "lucide-react";

export interface CreatedOrder {
  id: string;
  transactionRef: string;
  amount: string;
}

export const BANK_INFO = {
  bank: "Vietcombank",
  accountNumber: "0123 4567 8901",
  accountName: "HƯƠNG VỊ RESTAURANT",
};

export const QR_IMAGE = "/image/z8064283315306_c4627d252ae23402e005aef40fbfab35.jpg";

const QR_FALLBACK =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="250" height="250" viewBox="0 0 200 200"><rect width="200" height="200" fill="#f5f5f5"/><text x="100" y="100" text-anchor="middle" dy=".3em" font-size="14" fill="#9ca3af">QR Code không tải được</text></svg>`
  );

interface CartPaymentPanelProps {
  order: CreatedOrder;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
  onContinueShopping: () => void;
  onViewOrder: () => void;
}

export function CartPaymentPanel({
  order,
  copiedField,
  onCopy,
  onContinueShopping,
  onViewOrder,
}: CartPaymentPanelProps) {
  return (
    <div className="flex flex-col w-full bg-stone-50 min-h-screen py-12">
      <div className="max-w-lg mx-auto px-4 w-full">
        <div className="bg-white rounded-2xl shadow-sm border border-stone-100 p-6 md:p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-stone-900 mb-1">Đặt hàng thành công!</h2>
            <p className="text-sm text-stone-500">
              Vui lòng hoàn tất thanh toán để nhà hàng xác nhận đơn hàng của bạn.
            </p>
          </div>

          {/* Order Info */}
          <div className="bg-stone-50 rounded-lg p-4 mb-6 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-stone-500">Mã đơn hàng</span>
              <span className="font-mono font-medium">{order.id}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-stone-500">Mã giao dịch</span>
              <span className="font-mono text-xs text-stone-600">{order.transactionRef}</span>
            </div>
            <div className="flex justify-between text-sm border-t border-stone-200 pt-2">
              <span className="text-stone-700 font-medium">Số tiền thanh toán</span>
              <span className="font-bold text-lg text-amber-600">{order.amount}</span>
            </div>
          </div>

          {/* QR */}
          <div className="text-center mb-6 bg-amber-50/30 rounded-xl p-4">
            <div className="inline-block bg-white border-2 border-amber-200 rounded-xl p-4 mb-3 shadow-sm">
              <div className="w-56 h-56 relative mx-auto">
                <img
                  src={QR_IMAGE}
                  alt="Mã QR thanh toán"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    const target = e.currentTarget;
                    target.onerror = null;
                    target.src = QR_FALLBACK;
                  }}
                />
              </div>
            </div>
            <p className="text-sm font-medium text-stone-700">
              Quét mã QR bằng ứng dụng ngân hàng để chuyển khoản
            </p>
          </div>
{/* Bank Info */}
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-6 space-y-3">
            <h4 className="text-sm font-bold text-blue-900">Thông tin chuyển khoản:</h4>
            <div>
              <p className="text-xs text-blue-700">Ngân hàng</p>
              <p className="text-sm font-medium text-blue-900">{BANK_INFO.bank}</p>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs text-blue-700">Số tài khoản</p>
                <p className="text-sm font-bold text-blue-900">{BANK_INFO.accountNumber}</p>
              </div>
              <button
                onClick={() => onCopy(BANK_INFO.accountNumber, "account")}
                className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
              >
                {copiedField === "account" ? (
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
                onClick={() => onCopy(BANK_INFO.accountName, "name")}
                className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
              >
                {copiedField === "name" ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4 text-blue-600" />
                )}
              </button>
            </div>
            <div className="pt-2 border-t border-blue-200">
              <p className="text-xs text-blue-700">
                <span className="font-medium">Nội dung CK:</span>
                <span className="font-mono font-bold text-blue-900 ml-1">COC {order.id}</span>
              </p>
              <button
                onClick={() => onCopy(`COC ${order.id}`, "content")}
                className="mt-1 text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                {copiedField === "content" ? (
                  <>
                    <Check className="w-3 h-3" /> Đã sao chép
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Sao chép nội dung
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Pending notice */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <Loader2 className="w-4 h-4 text-amber-600 animate-spin" />
              <p className="text-sm font-medium text-amber-800">Đang chờ xác nhận thanh toán</p>
            </div>
            <p className="text-xs text-amber-600">
              Vui lòng chuyển khoản theo thông tin bên trên. Admin sẽ xác nhận sau khi nhận được tiền.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onContinueShopping}
              className="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl font-medium transition-colors text-sm"
            >
              Tiếp tục mua sắm
            </button>
            <button
              onClick={onViewOrder}
              className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-medium transition-colors text-sm"
            >
              Xem đơn hàng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}