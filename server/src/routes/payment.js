import { Router } from 'express';
import { pool } from '../config/database.js';

const router = Router();

// Simulate VNPay payment - create payment URL for reservation deposit
router.post('/create', async (req, res) => {
  try {
    const { reservation_id, amount, payment_method } = req.body;

    if (!reservation_id || !amount) {
      return res.status(400).json({ error: 'Thiếu thông tin thanh toán' });
    }

    // Generate transaction code
    const txnRef = `VNPAY-${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}`;
    
    // In production, this would call VNPay API to get payment URL
    // For simulation, we create a mock payment URL
    const paymentUrl = `${req.protocol}://${req.get('host')}/api/payment/simulate?txnRef=${txnRef}&reservationId=${reservation_id}&amount=${amount}&method=${payment_method || 'vnpay'}`;

    // Save payment transaction
    await pool.query(
      `INSERT INTO payments (transaction_ref, reservation_id, amount, payment_method, status) 
       VALUES (?, ?, ?, ?, 'pending')`,
      [txnRef, reservation_id, amount, payment_method || 'vnpay']
    );

    // Update reservation payment status
    await pool.query(
      `UPDATE reservations SET payment_status = 'unpaid', payment_method = ?, deposit_amount = ? WHERE id = ?`,
      [payment_method || 'vnpay', amount, reservation_id]
    );

    res.json({
      success: true,
      payment_url: paymentUrl,
      transaction_ref: txnRef,
      reservation_id,
      amount,
    });
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({ error: 'Lỗi tạo thanh toán' });
  }
});

// Simulate VNPay IPN (payment result callback)
router.get('/simulate', async (req, res) => {
  try {
    const { txnRef, reservationId, amount, method } = req.query;

    if (!txnRef || !reservationId) {
      return res.status(400).json({ error: 'Thiếu thông tin giao dịch' });
    }

    // Simulate successful payment (in production, verify with VNPay)
    const paymentSuccess = true;

    if (paymentSuccess) {
      // Update payment status
      await pool.query(
        `UPDATE payments SET status = 'completed', paid_at = NOW() WHERE transaction_ref = ?`,
        [txnRef]
      );

      // Update reservation payment status
      await pool.query(
        `UPDATE reservations SET payment_status = 'paid', payment_method = ?, status = 'confirmed' WHERE id = ?`,
        [method || 'vnpay', reservationId]
      );

      // Redirect to frontend success page
      res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/result?reservationId=${reservationId}&status=success&txnRef=${txnRef}`);
    } else {
      // Update payment failed
      await pool.query(
        `UPDATE payments SET status = 'failed' WHERE transaction_ref = ?`,
        [txnRef]
      );

      res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/result?reservationId=${reservationId}&status=failed`);
    }
  } catch (error) {
    console.error('Error processing payment:', error);
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/result?reservationId=${reservationId || ''}&status=error`);
  }
});

// Check payment status
router.get('/status/:reservationId', async (req, res) => {
  try {
    const { reservationId } = req.params;
    
    // First check reservation directly
    const [reservationRows] = await pool.query(
      `SELECT payment_status, status as reservation_status FROM reservations WHERE id = ?`,
      [reservationId]
    );

    if (reservationRows.length === 0) {
      return res.json({ 
        exists: false,
        reservation_id: reservationId,
        payment_status: 'unpaid',
        reservation_status: 'pending'
      });
    }

    const reservation = reservationRows[0];

    // Try to get payment record if table exists
    let paymentInfo = null;
    try {
      const [paymentRows] = await pool.query(
        `SELECT p.* FROM payments p WHERE p.reservation_id = ? ORDER BY p.created_at DESC LIMIT 1`,
        [reservationId]
      );
      if (paymentRows.length > 0) {
        paymentInfo = paymentRows[0];
      }
    } catch (paymentError) {
      // Payments table might not exist yet, that's okay
      console.log('Payments table check:', paymentError.message);
    }

    res.json({
      exists: true,
      payment_status: reservation.payment_status,
      reservation_status: reservation.reservation_status,
      payment: paymentInfo
    });
  } catch (error) {
    console.error('Error checking payment status:', error);
    res.status(500).json({ error: 'Lỗi kiểm tra thanh toán' });
  }
});

// Admin confirm payment for reservation
router.patch('/confirm/:reservationId', async (req, res) => {
  try {
    const { reservationId } = req.params;

    // Update payment records
    const [payments] = await pool.query(
      `UPDATE payments SET status = 'completed', paid_at = NOW() WHERE reservation_id = ? AND status = 'pending'`,
      [reservationId]
    );

    // Update reservation status
    const [result] = await pool.query(
      `UPDATE reservations SET payment_status = 'paid', status = 'confirmed' WHERE id = ?`,
      [reservationId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đặt bàn' });
    }

    res.json({ 
      success: true, 
      message: 'Xác nhận thanh toán thành công',
      reservation_id: reservationId 
    });
  } catch (error) {
    console.error('Error confirming payment:', error);
    res.status(500).json({ error: 'Lỗi xác nhận thanh toán' });
  }
});

// Get all payments (admin)
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, r.name as customer_name, r.guests, r.date, r.time 
       FROM payments p 
       JOIN reservations r ON p.reservation_id = r.id 
       ORDER BY p.created_at DESC`
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

export default router;