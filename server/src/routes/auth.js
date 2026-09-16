import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/database.js';
import nodemailer from 'nodemailer';

const router = Router();

// Nodemailer config
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Helper to generate 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Helper to send email or log to console
const sendMail = async (options) => {
  if (process.env.SMTP_USER && process.env.SMTP_PASS && process.env.SMTP_USER !== 'your_email@gmail.com') {
    await transporter.sendMail(options);
  } else {
    console.log('----------------------------------------------------');
    console.log('EMAIL SIMULATION (No valid SMTP config provided):');
    console.log(`To: ${options.to}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Body:\n${options.html.replace(/<[^>]+>/g, '\n')}`);
    console.log('----------------------------------------------------');
  }
};

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email và mật khẩu là bắt buộc' });
    }

    const [rows] = await pool.query(
      'SELECT id, email, password, role, is_email_verified FROM users WHERE email = ?',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });
    }

    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        is_email_verified: user.is_email_verified,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, role = 'Khách hàng' } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email và mật khẩu là bắt buộc' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOTP();

    const [result] = await pool.query(
      'INSERT INTO users (email, password, role, is_email_verified, email_verification_token) VALUES (?, ?, ?, ?, ?)',
      [email, hashedPassword, role, false, otp]
    );

    await sendMail({
      from: '"Hương Vị Restaurant" <no-reply@huongvi.vn>',
      to: email,
      subject: 'Mã xác thực tài khoản của bạn',
      html: `
        <h3>Xin chào,</h3>
        <p>Cảm ơn bạn đã đăng ký tài khoản tại Hương Vị Restaurant.</p>
        <p>Mã OTP xác thực của bạn là: <strong>${otp}</strong></p>
        <p>Vui lòng nhập mã này vào trang xác thực để hoàn tất quá trình đăng ký.</p>
      `
    });

    const token = jwt.sign(
      { id: result.insertId, email, role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: result.insertId,
        email,
        role,
        is_email_verified: 0,
      },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Email đã tồn tại' });
    }
    console.error('Register error:', error);
    res.status(500).json({ error: 'Lỗi server' });
  }
});

// Verify email
router.post('/verify-email', async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    const [users] = await pool.query(
      'SELECT id FROM users WHERE email = ? AND email_verification_token = ?',
      [email, otp]
    );

    if (users.length === 0) {
      return res.status(400).json({ error: 'Mã OTP không hợp lệ hoặc đã được sử dụng.' });
    }

    await pool.query(
      'UPDATE users SET is_email_verified = TRUE, email_verification_token = NULL WHERE id = ?',
      [users[0].id]
    );

    res.json({ message: 'Xác thực email thành công.' });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({ error: 'Lỗi khi xác thực email.' });
  }
});

// Forgot password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const [users] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    
    if (users.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy tài khoản với email này.' });
    }

    const otp = generateOTP();
    const resetPasswordExpires = new Date(Date.now() + 15 * 60000); // 15 mins

    await pool.query(
      'UPDATE users SET reset_password_token = ?, reset_password_expires = ? WHERE email = ?',
      [otp, resetPasswordExpires, email]
    );

    await sendMail({
      from: '"Hương Vị Restaurant" <no-reply@huongvi.vn>',
      to: email,
      subject: 'Mã OTP khôi phục mật khẩu',
      html: `
        <h3>Xin chào,</h3>
        <p>Bạn đã yêu cầu đặt lại mật khẩu.</p>
        <p>Mã OTP của bạn là: <strong>${otp}</strong></p>
        <p>Mã này sẽ hết hạn sau 15 phút. Vui lòng không chia sẻ mã này cho bất kỳ ai.</p>
      `
    });

    res.json({ message: 'Mã OTP đã được gửi đến email của bạn.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Lỗi khi gửi email.' });
  }
});

// Reset password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    
    const [users] = await pool.query(
      'SELECT id FROM users WHERE email = ? AND reset_password_token = ? AND reset_password_expires > NOW()',
      [email, otp]
    );

    if (users.length === 0) {
      return res.status(400).json({ error: 'Mã OTP không hợp lệ hoặc đã hết hạn.' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.query(
      'UPDATE users SET password = ?, reset_password_token = NULL, reset_password_expires = NULL WHERE id = ?',
      [hashedPassword, users[0].id]
    );

    res.json({ message: 'Đặt lại mật khẩu thành công.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Lỗi khi đặt lại mật khẩu.' });
  }
});

// Verify token (current user)
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'Không có token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    const [rows] = await pool.query(
      'SELECT id, email, role, is_email_verified FROM users WHERE id = ?',
      [decoded.id]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'User không tồn tại' });
    }

    res.json({ user: rows[0] });
  } catch (error) {
    res.status(401).json({ error: 'Token không hợp lệ' });
  }
});

export default router;