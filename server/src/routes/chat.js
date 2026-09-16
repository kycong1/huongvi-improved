import { Router } from 'express';
import { pool } from '../config/database.js';

const router = Router();

// Middleware to verify admin
const requireAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const token = authHeader.split(' ')[1];
    const jwt = (await import('jsonwebtoken')).default;
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'huongvi-secret-key-2024');
    req.user = decoded;
    if (decoded.role !== 'Admin') {
      return res.status(403).json({ error: 'Forbidden - Admin only' });
    }
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Get all conversations (admin only)
router.get('/conversations', requireAdmin, async (req, res) => {
  try {
    const { status } = req.query;
    let query = `
      SELECT 
        c.*,
        (SELECT text FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT COUNT(*) FROM messages WHERE conversation_id = c.id AND sender != 'admin' AND created_at > COALESCE(c.updated_at, '1970-01-01')) as unread_count
      FROM conversations c
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND c.status = ?';
      params.push(status);
    }

    query += ' ORDER BY c.updated_at DESC';

    const [rows] = await pool.query(query, params);
    
    // Map to frontend format
    const conversations = rows.map(row => ({
      id: row.id,
      guestName: row.guest_name,
      guestPhone: row.guest_phone,
      lastMessage: row.last_message || '',
      lastTime: getTimeAgo(row.updated_at),
      unread: row.unread_count || 0,
      status: row.status,
    }));

    res.json(conversations);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Get messages for a conversation (admin only)
router.get('/conversations/:id/messages', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      'SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC',
      [id]
    );
    
    const messages = rows.map(row => ({
      id: `msg-${row.id}`,
      text: row.text,
      sender: row.sender === 'admin' ? 'bot' : 'user',
      timestamp: row.created_at,
    }));

    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Send a message as admin
router.post('/conversations/:id/messages', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Nội dung tin nhắn không được để trống' });
    }

    // Insert message
    await pool.query(
      'INSERT INTO messages (conversation_id, sender, text) VALUES (?, ?, ?)',
      [id, 'admin', text.trim()]
    );

    // Update conversation status and updated_at
    await pool.query(
      'UPDATE conversations SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      ['read', id]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Update conversation status (admin only)
router.patch('/conversations/:id/status', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['new', 'read', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
    }

    await pool.query(
      'UPDATE conversations SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Error updating conversation status:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Delete conversation (admin only)
router.delete('/conversations/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM conversations WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Send a message as user (from chatbox - no auth required)
router.post('/messages', async (req, res) => {
  try {
    const { guest_name, guest_phone, text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Nội dung tin nhắn không được để trống' });
    }

    const name = guest_name || 'Khách vãng lai';
    const phone = guest_phone || '';

    // Find existing conversation for this phone, or create new
    let convId;
    if (phone) {
      const [existing] = await pool.query(
        'SELECT id FROM conversations WHERE guest_phone = ? AND status != ? ORDER BY updated_at DESC LIMIT 1',
        [phone, 'resolved']
      );
      if (existing.length > 0) {
        convId = existing[0].id;
      }
    }

    if (!convId) {
      convId = `CONV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      await pool.query(
        'INSERT INTO conversations (id, guest_name, guest_phone, status) VALUES (?, ?, ?, ?)',
        [convId, name, phone || null, 'new']
      );
    }

    // Insert message
    await pool.query(
      'INSERT INTO messages (conversation_id, sender, text) VALUES (?, ?, ?)',
      [convId, 'user', text.trim()]
    );

    // Update conversation
    await pool.query(
      'UPDATE conversations SET guest_name = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, 'new', convId]
    );

    // Generate bot response
    const botResponse = await generateBotResponse(text);

    // Save bot response
    await pool.query(
      'INSERT INTO messages (conversation_id, sender, text) VALUES (?, ?, ?)',
      [convId, 'bot', botResponse]
    );

    res.json({ 
      success: true, 
      conversation_id: convId,
      bot_response: botResponse 
    });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Keyword-based responses (copied from ChatContext)
const FAQ_RESPONSES = [
  {
    keywords: ["địa chỉ", "ở đâu", "đường đi", "cách đến"],
    response: "📍 Nhà hàng Hương Vị tọa lạc tại **123 Đường Ẩm Thực, Quận 1, TP. Hồ Chí Minh**. Rất dễ tìm thấy, bạn có thể dùng taxi hoặc xe ôm công nghệ đều tiện lợi!",
  },
  {
    keywords: ["giờ", "mở cửa", "đóng cửa", "khi nào"],
    response: "🕐 Giờ mở cửa của Hương Vị:\n• Thứ 2 - Thứ 6: 10:00 - 22:00\n• Thứ 7 - Chủ Nhật: 09:00 - 23:00\nChúng tôi mở cửa tất cả các ngày trong tuần!",
  },
  {
    keywords: ["đặt bàn", "reservation", "book", "đặt chỗ"],
    response: "🍽️ Để đặt bàn tại Hương Vị, bạn có thể:\n• Đặt trực tiếp trên website qua trang **Đặt bàn**\n• Gọi hotline **(084) 123 456 789**\n• Hoặc để lại thông tin, chúng tôi sẽ liên hệ lại ngay!",
  },
  {
    keywords: ["menu", "thực đơn", "món ăn", "đồ ăn", "món gì"],
    response: "📋 Thực đơn của Hương Vị rất đa dạng với các món:\n• **Khai vị:** Súp Hải Sản Vi Cá (250.000đ), Gỏi Cuốn Tôm Thịt (180.000đ)\n• **Món chính:** Bò Wagyu Nướng Đá (1.250.000đ), Cá Hồi Áp Chảo (450.000đ)\n• **Tráng miệng:** Panna Cotta (120.000đ), Tiramisu (150.000đ)\n• **Đồ uống:** Trà trái cây (85.000đ), Vang đỏ Bordeaux (280.000đ)\n👉 Xem chi tiết tại trang **Thực đơn** trên website!",
  },
  {
    keywords: ["giá", "bao nhiêu tiền", "đắt", "rẻ", "khuyến mãi", "giảm giá"],
    response: "💰 Thông tin giá & khuyến mãi hiện tại:\n• Giá các món từ **85.000đ - 1.250.000đ**\n• 🎉 **Ưu đãi cuối tuần:** Giảm 20% món khai vị Thứ 7 & Chủ Nhật\n• 🎂 **Sinh nhật:** Tặng bánh kem + chai vang cho tiệc trên 4 người\n• 👑 **Hội viên VIP:** Tích điểm đổi quà & ưu đãi đặc biệt",
  },
  {
    keywords: ["liên hệ", "hotline", "số điện thoại", "gọi", "email", "contact"],
    response: "📞 Thông tin liên hệ Hương Vị:\n• Hotline: **(084) 123 456 789**\n• Email: **info@huongvi.vn**\n• Website: **huongvi.vn**\n• Địa chỉ: 123 Đường Ẩm Thực, Quận 1, TP. HCM",
  },
  {
    keywords: ["gửi xe", "đỗ xe", "parking", "xe hơi", "xe máy"],
    response: "🅿️ Nhà hàng có bãi đỗ xe rộng rãi, miễn phí cho khách hàng:\n• Xe hơi: Có bãi đỗ riêng với bảo vệ trông giữ\n• Xe máy: Bãi gửi xe ngay trước nhà hàng",
  },
  {
    keywords: ["wifi", "internet", "mạng"],
    response: "📶 Nhà hàng có Wifi miễn phí tốc độ cao. Bạn vui lòng hỏi nhân viên để được cung cấp mật khẩu khi đến nhà hàng nhé!",
  },
];

async function generateBotResponse(userMessage) {
  const lowerMsg = userMessage.toLowerCase();
  
  // Check for greetings
  if (/^(chào|hello|hi|helo|chao|xin chào|hey|hí|hế lô)/i.test(lowerMsg)) {
    return "Xin chào! 👋 Chào mừng bạn đến với **Nhà hàng Hương Vị**. Tôi có thể giúp gì cho bạn? (Ví dụ: hỏi về thực đơn, đặt bàn, giờ mở cửa...)";
  }
  
  // Check for thanks
  if (/^(cảm ơn|cám ơn|thanks|thank)/i.test(lowerMsg)) {
    return "Cảm ơn bạn! 😊 Nếu cần thêm thông tin gì, đừng ngần ngại hỏi tôi nhé. Chúc bạn một ngày tuyệt vời!";
  }
  
  // Check for goodbye
  if (/^(tạm biệt|bye|goodbye|bái bai|chào tạm biệt)/i.test(lowerMsg)) {
    return "Tạm biệt bạn! 👋 Hẹn gặp lại tại **Nhà hàng Hương Vị**. Chúc bạn luôn vui vẻ và ngon miệng!";
  }

  // Check against FAQ keywords
  for (const faq of FAQ_RESPONSES) {
    if (faq.keywords.some((keyword) => lowerMsg.includes(keyword))) {
      return faq.response;
    }
  }
  
  // Default response
  return "Cảm ơn bạn đã quan tâm! 💬 Tôi có thể giúp bạn các thông tin sau:\n\n• 🏠 **Địa chỉ & giờ mở cửa**\n• 📋 **Thực đơn & giá cả**\n• 🍽️ **Đặt bàn**\n• 🎉 **Khuyến mãi**\n• 📞 **Liên hệ**\n\nBạn muốn hỏi về vấn đề gì ạ?";
}

function getTimeAgo(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Vừa xong';
  if (minutes < 60) return `${minutes} phút trước`;
  if (hours < 24) return `${hours} giờ trước`;
  if (days < 7) return `${days} ngày trước`;
  return new Date(date).toLocaleDateString('vi-VN');
}

export default router;