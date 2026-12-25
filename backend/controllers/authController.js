const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendOTP, verifyOTP } = require('../services/twilioOtpService');
const { query, isConfigured } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const DEFAULT_COUNTRY_CODE = process.env.DEFAULT_COUNTRY_CODE || '91';

const normalizeEmail = (email) => (email ? String(email).trim().toLowerCase() : null);

const ensurePhone = (phone) => {
  if (!phone) return { ok: false, error: 'Phone is required' };
  let normalized = String(phone).trim().replace(/\s+/g, '');
  if (!normalized.startsWith('+')) {
    normalized = `+${DEFAULT_COUNTRY_CODE}${normalized.replace(/^\+/, '')}`;
  }
  if (!/^\+\d{10,15}$/.test(normalized)) {
    return { ok: false, error: 'Invalid phone format. Use E.164 (e.g. +917986621813)' };
  }
  return { ok: true, phone: normalized };
};

// Signup Initiate
exports.signupInitiate = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    console.log('[Signup] Request:', { name, email, phone, role });

    if (!name || !password || !role) {
      return res.status(400).json({ error: 'Name, PIN/Password, and Role are required' });
    }

    const phoneCheck = ensurePhone(phone);
    if (!phoneCheck.ok) return res.status(400).json({ error: phoneCheck.error });
    const normalizedPhone = phoneCheck.phone;
    const normalizedEmail = normalizeEmail(email);

    if (!isConfigured()) return res.status(503).json({ error: 'PostgreSQL Database not configured' });

    if (normalizedEmail) {
      const existing = await query(
        'SELECT id FROM users WHERE email = $1 OR phone = $2 LIMIT 1',
        [normalizedEmail, normalizedPhone]
      );
      if (existing.rows.length > 0) {
        return res.status(400).json({ error: 'User with this email or phone already exists' });
      }
    } else {
      const existing = await query(
        'SELECT id FROM users WHERE phone = $1 LIMIT 1',
        [normalizedPhone]
      );
      if (existing.rows.length > 0) {
        return res.status(400).json({ error: 'User with this email or phone already exists' });
      }
    }

    const otpResult = await sendOTP(normalizedPhone);
    res.status(200).json({
      message: 'OTP sent successfully',
      phone: normalizedPhone,
      otpSent: true,
      otpStatus: otpResult?.status,
      ...(otpResult?.devOtp ? { devOtp: otpResult.devOtp } : {}),
    });
  } catch (error) {
    console.error('[Signup Initiate Error]:', error);
    res.status(500).json({ error: error.message || 'Server error during signup initiate' });
  }
};

// Signup Verify
exports.signupVerifyOTP = async (req, res) => {
  try {
    const { name, email, phone, password, otp, otpSms, role } = req.body;
    const code = otpSms || otp;

    if (!code) return res.status(400).json({ error: 'OTP is required' });

    const phoneCheck = ensurePhone(phone);
    if (!phoneCheck.ok) return res.status(400).json({ error: phoneCheck.error });
    const normalizedPhone = phoneCheck.phone;
    const normalizedEmail = normalizeEmail(email);

    const isVerified = await verifyOTP(normalizedPhone, code);
    if (!isVerified) return res.status(400).json({ error: 'Invalid or expired OTP' });

    const hashedPassword = await bcrypt.hash(String(password), 10);
    const userRole = role || 'tenant';

    const result = await query(
      `INSERT INTO users (name, email, phone, password, role, verified)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       RETURNING id, name, role`,
      [name, normalizedEmail, normalizedPhone, hashedPassword, userRole]
    );

    const createdUser = result.rows[0];
    const userId = String(createdUser.id);
    const token = jwt.sign({ id: userId, role: createdUser.role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: 'Registration successful',
      user: { id: userId, name: createdUser.name, role: createdUser.role },
      token,
    });
  } catch (error) {
    console.error('[Signup Verify Error]:', error);
    if (error.code === '23505') {
      return res.status(400).json({ error: 'User with this email or phone already exists' });
    }
    res.status(500).json({ error: 'Failed to complete registration' });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, phone, password, pin } = req.body;
    const secret = pin || password;

    if (!secret) return res.status(400).json({ error: 'Password or PIN is required' });
    if (!isConfigured()) return res.status(503).json({ error: 'PostgreSQL Database not configured' });

    let result;
    if (phone) {
      const phoneCheck = ensurePhone(phone);
      if (!phoneCheck.ok) return res.status(400).json({ error: phoneCheck.error });
      result = await query('SELECT id, name, role, password FROM users WHERE phone = $1 LIMIT 1', [phoneCheck.phone]);
    } else if (email) {
      result = await query('SELECT id, name, role, password FROM users WHERE email = $1 LIMIT 1', [normalizeEmail(email)]);
    } else {
      return res.status(400).json({ error: 'Email or Phone is required' });
    }

    if (result.rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(String(secret), user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

    const userId = String(user.id);
    const token = jwt.sign({ id: userId, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Login successful', user: { id: userId, name: user.name, role: user.role }, token });
  } catch (error) {
    console.error('[Login Error]:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

// Forgot Password Initiate
exports.forgotPasswordInitiate = async (req, res) => {
  try {
    const { phone } = req.body;
    const phoneCheck = ensurePhone(phone);
    if (!phoneCheck.ok) return res.status(400).json({ error: phoneCheck.error });

    const result = await query('SELECT id FROM users WHERE phone = $1 LIMIT 1', [phoneCheck.phone]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'No user found with this phone number' });

    const otpResult = await sendOTP(phoneCheck.phone);
    res.json({
      message: 'OTP sent for password reset',
      phone: phoneCheck.phone,
      otpStatus: otpResult?.status,
      ...(otpResult?.devOtp ? { devOtp: otpResult.devOtp } : {}),
    });
  } catch (error) {
    console.error('[Forgot Password Error]:', error);
    res.status(500).json({ error: 'Failed to initiate password reset' });
  }
};

// Forgot Password Verify
exports.forgotPasswordVerifyOTP = async (req, res) => {
  try {
    const { phone, otp, otpSms } = req.body;
    const code = otpSms || otp;
    const phoneCheck = ensurePhone(phone);
    if (!phoneCheck.ok) return res.status(400).json({ error: phoneCheck.error });

    const isVerified = await verifyOTP(phoneCheck.phone, code);
    if (!isVerified) return res.status(400).json({ error: 'Invalid or expired OTP' });

    const result = await query('SELECT id FROM users WHERE phone = $1 LIMIT 1', [phoneCheck.phone]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'No user found with this phone number' });

    const resetToken = jwt.sign({ id: String(result.rows[0].id), purpose: 'reset' }, JWT_SECRET, { expiresIn: '15m' });
    res.json({ message: 'OTP verified', resetToken });
  } catch (error) {
    console.error('[Forgot Password Verify Error]:', error);
    res.status(500).json({ error: 'Verification failed' });
  }
};

// Reset Password
exports.resetPassword = async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;
    if (!resetToken || !newPassword) return res.status(400).json({ error: 'Token and new password are required' });

    const decoded = jwt.verify(resetToken, JWT_SECRET);
    if (decoded.purpose !== 'reset') return res.status(400).json({ error: 'Invalid reset token' });

    const hashedPassword = await bcrypt.hash(String(newPassword), 10);
    await query('UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2', [hashedPassword, decoded.id]);

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error('[Reset Password Error]:', error);
    res.status(400).json({ error: 'Token expired or invalid' });
  }
};

// Delete Account Initiate
exports.deleteAccountInitiate = async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Access denied' });

    const decoded = jwt.verify(token, JWT_SECRET);
    const userId = decoded.id;

    const result = await query('SELECT id, phone FROM users WHERE id = $1 LIMIT 1', [userId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });

    const phone = result.rows[0].phone;
    if (!phone) return res.status(400).json({ error: 'No phone number attached to this account' });

    await sendOTP(phone);
    res.json({ message: 'OTP sent to confirm account deletion', phone });
  } catch (error) {
    console.error('[Delete Account Initiate Error]:', error);
    res.status(500).json({ error: 'Failed to initiate account deletion' });
  }
};

// Delete Account Verify
exports.deleteAccountVerify = async (req, res) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Access denied' });

    const decoded = jwt.verify(token, JWT_SECRET);
    const userId = decoded.id;

    const { otp } = req.body;
    if (!otp) return res.status(400).json({ error: 'OTP is required' });

    const result = await query('SELECT id, phone FROM users WHERE id = $1 LIMIT 1', [userId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });

    const phone = result.rows[0].phone;
    const isVerified = await verifyOTP(phone, otp);
    if (!isVerified) return res.status(400).json({ error: 'Invalid or expired OTP' });

    await query('DELETE FROM users WHERE id = $1', [userId]);
    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('[Delete Account Verify Error]:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
};
