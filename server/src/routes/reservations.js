import { Router } from 'express';
import { pool } from '../config/database.js';

const router = Router();

// Get all reservations
router.get('/', async (req, res) => {
  try {
    const { status, date, search } = req.query;
    
    let query = 'SELECT * FROM reservations WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (date) {
      query += ' AND date = ?';
      params.push(date);
    }

    if (search) {
      query += ' AND (name LIKE ? OR phone LIKE ? OR id LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching reservations:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Get single reservation
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM reservations WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đặt bàn' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching reservation:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Create reservation
router.post('/', async (req, res) => {
  try {
    const { name, phone, date, time, guests, note, payment_method } = req.body;

    if (!name || !phone || !date || !time || !guests) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    // Generate reservation ID
    const now = new Date();
    const year = now.getFullYear().toString().slice(2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 900 + 100);
    const reservationId = `RES-${year}${month}-${random}`;

    // Set deposit amount: 100,000đ per person for online payment, null for cash
    const depositAmount = (payment_method && payment_method !== 'cash') 
      ? (guests * 100000).toLocaleString('vi-VN') + 'đ' 
      : null;

    const [result] = await pool.query(
      `INSERT INTO reservations (id, name, phone, date, time, guests, note, status, payment_method, payment_status, deposit_amount) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [reservationId, name, phone, date, time, guests, note || null, 'pending', payment_method || 'cash', 'unpaid', depositAmount]
    );

    const [newReservation] = await pool.query('SELECT * FROM reservations WHERE id = ?', [reservationId]);
    res.status(201).json(newReservation[0]);
  } catch (error) {
    console.error('Error creating reservation:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Update reservation status (admin only)
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['pending', 'confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    }

    const [result] = await pool.query(
      'UPDATE reservations SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đặt bàn' });
    }

    res.json({ message: 'Cập nhật trạng thái thành công' });
  } catch (error) {
    console.error('Error updating reservation status:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Update reservation (admin only)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, date, time, guests, note, status } = req.body;

    const [result] = await pool.query(
      `UPDATE reservations 
       SET name = ?, phone = ?, date = ?, time = ?, guests = ?, note = ?, status = ?
       WHERE id = ?`,
      [name, phone, date, time, guests, note, status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đặt bàn' });
    }

    const [updatedReservation] = await pool.query('SELECT * FROM reservations WHERE id = ?', [id]);
    res.json(updatedReservation[0]);
  } catch (error) {
    console.error('Error updating reservation:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Delete reservation (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM reservations WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đặt bàn' });
    }

    res.json({ message: 'Xóa đặt bàn thành công' });
  } catch (error) {
    console.error('Error deleting reservation:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

export default router;