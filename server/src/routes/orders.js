import { Router } from 'express';
import { pool } from '../config/database.js';

const router = Router();

// Get all orders (admin only)
router.get('/', async (req, res) => {
  try {
    const { status, user_id, search } = req.query;
    
    let query = `
      SELECT o.*, u.email as user_email 
      FROM orders o 
      LEFT JOIN users u ON o.user_id = u.id 
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND o.status = ?';
      params.push(status);
    }

    if (user_id) {
      query += ' AND o.user_id = ?';
      params.push(user_id);
    }

    if (search) {
      query += ' AND (o.customer_name LIKE ? OR o.customer_phone LIKE ? OR o.id LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    query += ' ORDER BY o.created_at DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Get user's orders (must be before /:id to avoid route conflicts)
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const [rows] = await pool.query(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Get single order with items
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [orderRows] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
    
    if (orderRows.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
    }

    const [itemRows] = await pool.query(
      'SELECT oi.*, mi.name, mi.image FROM order_items oi JOIN menu_items mi ON oi.menu_item_id = mi.id WHERE oi.order_id = ?',
      [id]
    );

    res.json({
      order: orderRows[0],
      items: itemRows
    });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Create order
router.post('/', async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { customer_name, customer_phone, customer_email, items, payment_method, note, user_id } = req.body;

    if (!customer_name || !customer_phone || !items || items.length === 0) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    // Calculate total
    let total = 0;
    for (const item of items) {
      const price = parseFloat(item.price.replace(/\./g, '').replace('đ', ''));
      total += price * item.quantity;
    }
    const totalAmount = total.toLocaleString('vi-VN') + 'đ';

    // Generate order ID
    const now = new Date();
    const year = now.getFullYear().toString().slice(2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 9000 + 1000);
    const orderId = `ORD-${year}${month}-${random}`;

    await connection.beginTransaction();

    // Insert order
    await connection.query(
      `INSERT INTO orders (id, user_id, customer_name, customer_phone, customer_email, total_amount, payment_method, note) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [orderId, user_id || null, customer_name, customer_phone, customer_email || null, totalAmount, payment_method || 'cash', note || null]
    );

    // Insert order items
    for (const item of items) {
      await connection.query(
        'INSERT INTO order_items (order_id, menu_item_id, quantity, price, note) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.menu_item_id, item.quantity, item.price, item.note || null]
      );
    }

    await connection.commit();

    const [newOrder] = await pool.query('SELECT * FROM orders WHERE id = ?', [orderId]);
    res.status(201).json(newOrder[0]);
  } catch (error) {
    await connection.rollback();
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Lỗi server' });
  } finally {
    connection.release();
  }
});

// Update order status (admin only)
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    }

    const [result] = await pool.query(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
    }

    res.json({ message: 'Cập nhật trạng thái thành công' });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Cancel order
router.patch('/:id/cancel', async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query(
      'UPDATE orders SET status = ? WHERE id = ?',
      ['cancelled', id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
    }

    res.json({ message: 'Hủy đơn hàng thành công' });
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

export default router;