import { Router } from 'express';
import { pool } from '../config/database.js';

const router = Router();

// Get all menu items
router.get('/', async (req, res) => {
  try {
    const { status, category } = req.query;
    
    let query = 'SELECT * FROM menu_items WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ' ORDER BY featured DESC, created_at DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching menu items:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Get single menu item
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy món ăn' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching menu item:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Create menu item (admin only)
router.post('/', async (req, res) => {
  try {
    const { name, category, price, description, image, featured, rating, status } = req.body;

    if (!name || !category || !price || !description) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    const [result] = await pool.query(
      `INSERT INTO menu_items (name, category, price, description, image, featured, rating, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        category,
        price,
        description,
        image || null,
        featured || false,
        rating || 4.5,
        status || 'active',
      ]
    );

    const [newItem] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [result.insertId]);
    res.status(201).json(newItem[0]);
  } catch (error) {
    console.error('Error creating menu item:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Update menu item (admin only)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, price, description, image, featured, rating, status } = req.body;

    const [result] = await pool.query(
      `UPDATE menu_items 
       SET name = ?, category = ?, price = ?, description = ?, image = ?, featured = ?, rating = ?, status = ?
       WHERE id = ?`,
      [name, category, price, description, image, featured, rating, status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy món ăn' });
    }

    const [updatedItem] = await pool.query('SELECT * FROM menu_items WHERE id = ?', [id]);
    res.json(updatedItem[0]);
  } catch (error) {
    console.error('Error updating menu item:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Update menu item status (admin only)
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['active', 'inactive'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    }

    const [result] = await pool.query(
      'UPDATE menu_items SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy món ăn' });
    }

    res.json({ message: 'Cập nhật trạng thái thành công' });
  } catch (error) {
    console.error('Error updating menu item status:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Delete menu item (admin only)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM menu_items WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Không tìm thấy món ăn' });
    }

    res.json({ message: 'Xóa món ăn thành công' });
  } catch (error) {
    console.error('Error deleting menu item:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

export default router;