import express from 'express';
import cors from 'cors';
import * as nodemailer from 'nodemailer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Development fallback for JWT secret to avoid runtime failures when env is missing
if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'development') {
  console.warn('Warning: JWT_SECRET is not set — using development fallback. Do NOT use in production.');
  process.env.JWT_SECRET = 'devsecret';
}

// CORS: Allow only your frontend's HTTPS origin
app.use(cors({
  origin: (origin, callback) => {
    // No origin (server-to-server, curl) -> allow
    if (!origin) return callback(null, true);

    // Allow explicit FRONTEND_URL if set (exact match)
    const frontendUrl = process.env.FRONTEND_URL;
    if (frontendUrl && origin === frontendUrl) return callback(null, true);

  // Allow common local dev origins: localhost, loopback, and typical LAN IP ranges
  // Match: http(s)://localhost[:port], 127.0.0.1[:port], [::1][:port], 192.168.x.x[:port], 10.x.x.x[:port], 172.[16-31].x.x[:port]
  const localNetworkRegex = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3})(:\d+)?$/i;
  if (localNetworkRegex.test(origin)) return callback(null, true);

    console.warn(`[CORS] Rejected origin: ${origin}`);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json()); 

// Single request logger to help debugging proxy / API routing
app.use((req, res, next) => {
  try {
    const snippet = req.body && Object.keys(req.body).length ? JSON.stringify(req.body).slice(0, 300) : undefined;
    console.log(`[API LOG] ${new Date().toISOString()} ${req.method} ${req.originalUrl} ${snippet ? '- body:' + snippet : ''}`);
  } catch (e) {
    console.log('[API LOG] error serializing body');
  }
  next();
});



// HTTPS server setup

// ...rest of your code (no app.listen at the bottom!)...

// Middleware

// Email transporter
const transporter = nodemailer.createTransport({ // Correct method name: createTransport
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false, // Or true, depending on your SMTP server configuration
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// In-memory storage (replace with database in production)
let users = [
  {
    id: '1',
    email: 'admin@kws.go.ke',
    password: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    name: 'System Administrator',
    isActive: true,
    createdAt: new Date().toISOString()
  }
];

let otpStore = new Map(); // Store OTPs temporarily
let passwordResetTokens = new Map(); // Store password reset tokens

// Generate OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP Email
const sendOTPEmail = async (email, otp, purpose = 'login') => {
  const subject = purpose === 'login' ? 'KWS Portal - Login OTP' : 'KWS Portal - Password Reset OTP';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #2d5016 0%, #8fbc8f 100%); padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">🐘 Kenya Wildlife Service</h1>
        <p style="color: white; margin: 5px 0;">Station Management Portal</p>
      </div>
      <div style="padding: 30px; background: #f9f9f9;">
        <h2 style="color: #2d5016;">Your OTP Code</h2>
        <p>Your One-Time Password for ${purpose} is:</p>
        <div style="background: white; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
          <h1 style="color: #2d5016; font-size: 36px; margin: 0; letter-spacing: 5px;">${otp}</h1>
        </div>
        <p><strong>This OTP will expire in 10 minutes.</strong></p>
        <p>If you didn't request this OTP, please ignore this email.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #666; font-size: 14px;">
          Kenya Wildlife Service - Protecting Kenya's Wildlife Heritage<br>
          This is an automated message, please do not reply.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: email,
    subject,
    html
  });
};

// Send Default Password Email
const sendDefaultPasswordEmail = async (email, password, name) => {
  const FRONTEND_URL = process.env.FRONTEND_URL || 'https://localhost:5173';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #2d5016 0%, #8fbc8f 100%); padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">🐘 Kenya Wildlife Service</h1>
        <p style="color: white; margin: 5px 0;">Station Management Portal</p>
      </div>
      <div style="padding: 30px; background: #f9f9f9;">
        <h2 style="color: #2d5016;">Welcome to KWS Portal</h2>
        <p>Dear ${name},</p>
        <p>Your account has been created in the KWS Station Management Portal. Here are your login credentials:</p>
        <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Temporary Password:</strong> <span style="color: #2d5016; font-weight: bold;">${password}</span></p>
        </div>
        <p><strong>Important:</strong> Please change your password immediately after your first login for security purposes.</p>
        <p>You can access the portal at: <a href="${FRONTEND_URL}" style="color: #2d5016;">KWS Station Portal</a></p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #666; font-size: 14px;">
          Kenya Wildlife Service - Protecting Kenya's Wildlife Heritage<br>
          This is an automated message, please do not reply.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: email,
    subject: 'KWS Portal - Account Created',
    html
  });
};

// Routes

// Request OTP for login
app.post('/api/request-otp', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.endsWith('@kws.go.ke')) {
      return res.status(400).json({ error: 'Valid KWS email required' });
    }

    // Check if user exists or if it's emergency admin
    const user = users.find(u => u.email === email);
    const isEmergencyAdmin = email === process.env.EMERGENCY_ADMIN_EMAIL;

    if (!user && !isEmergencyAdmin) {
      return res.status(404).json({ error: 'User not found in system' });
    }

    if (user && !user.isActive) {
      return res.status(403).json({ error: 'Account is deactivated' });
    }

    const otp = generateOTP();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    otpStore.set(email, { otp, expiresAt, purpose: 'login' });

    await sendOTPEmail(email, otp, 'login');

    res.json({ message: 'OTP sent successfully' });
  } catch (error) {
    console.error('OTP request error:', error);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// Verify OTP and login
app.post('/api/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    const storedOTP = otpStore.get(email);
    if (!storedOTP) {
      return res.status(400).json({ error: 'No OTP found for this email' });
    }

    if (Date.now() > storedOTP.expiresAt) {
      otpStore.delete(email);
      return res.status(400).json({ error: 'OTP has expired' });
    }

    if (storedOTP.otp !== otp) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    otpStore.delete(email);

    // Handle emergency admin login
    if (email === process.env.EMERGENCY_ADMIN_EMAIL) {
      const emergencyUser = {
        id: 'emergency-admin',
        email: email,
        role: 'admin',
        name: 'Emergency Administrator',
        isEmergencyAdmin: true
      };

      const token = jwt.sign(emergencyUser, process.env.JWT_SECRET, { expiresIn: '24h' });
      return res.json({ user: emergencyUser, token });
    }

    // Regular user login
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { password, ...userWithoutPassword } = user;
    const token = jwt.sign(userWithoutPassword, process.env.JWT_SECRET, { expiresIn: '24h' });

    res.json({ user: userWithoutPassword, token });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ error: 'Failed to verify OTP' });
  }
});

// Traditional password login (for users who prefer it)
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !email.endsWith('@kws.go.ke')) {
      return res.status(400).json({ error: 'Valid KWS email required' });
    }

    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: 'Account is deactivated' });
    }

    const isValidPassword = bcrypt.compareSync(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    const { password: _, ...userWithoutPassword } = user;
    const token = jwt.sign(userWithoutPassword, process.env.JWT_SECRET, { expiresIn: '24h' });

    res.json({ user: userWithoutPassword, token });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Get all users (admin and corporal only)
app.get('/api/users', authenticateToken, (req, res) => {
  if (!['admin', 'corporal'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Insufficient permissions' });
  }

  const usersWithoutPasswords = users.map(({ password, ...user }) => user);
  res.json(usersWithoutPasswords);
});

// Create new user (admin and corporal only)
app.post('/api/users', authenticateToken, async (req, res) => {
  try {
    if (!['admin', 'corporal'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    const { email, name, role } = req.body;

    if (!email || !email.endsWith('@kws.go.ke')) {
      return res.status(400).json({ error: 'Valid KWS email required' });
    }

    if (users.find(u => u.email === email)) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const defaultPassword = 'KWS' + Math.floor(1000 + Math.random() * 9000);
    const hashedPassword = bcrypt.hashSync(defaultPassword, 10);

    const newUser = {
      id: uuidv4(),
      email,
      password: hashedPassword,
      name,
      role: role || 'ranger',
      isActive: true,
      mustChangePassword: true,
      createdAt: new Date().toISOString(),
      createdBy: req.user.email
    };

    users.push(newUser);

    // Send default password email
    await sendDefaultPasswordEmail(email, defaultPassword, name);

    const { password, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    console.error('User creation error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Update user (admin only for others, users can update themselves)
app.put('/api/users/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const userIndex = users.findIndex(u => u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check permissions
    const isOwnAccount = req.user.id === id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwnAccount && !isAdmin) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    // Handle password change
    if (updates.newPassword) {
      if (updates.currentPassword) {
        const isValidPassword = bcrypt.compareSync(updates.currentPassword, users[userIndex].password);
        if (!isValidPassword) {
          return res.status(400).json({ error: 'Current password is incorrect' });
        }
      } else if (!isAdmin) {
        return res.status(400).json({ error: 'Current password required' });
      }

      updates.password = bcrypt.hashSync(updates.newPassword, 10);
      updates.mustChangePassword = false;
      delete updates.newPassword;
      delete updates.currentPassword;
    }

    // Update user
    users[userIndex] = {
      ...users[userIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    const { password, ...userWithoutPassword } = users[userIndex];
    res.json(userWithoutPassword);
  } catch (error) {
    console.error('User update error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// Delete user (admin and corporal only)
app.delete('/api/users/:id', authenticateToken, (req, res) => {
  try {
    if (!['admin', 'corporal'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    const { id } = req.params;
    const userIndex = users.findIndex(u => u.id === id);

    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent deleting the last admin
    const user = users[userIndex];
    if (user.role === 'admin') {
      const adminCount = users.filter(u => u.role === 'admin' && u.isActive).length;
      if (adminCount <= 1) {
        return res.status(400).json({ error: 'Cannot delete the last admin user' });
      }
    }

    users.splice(userIndex, 1);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('User deletion error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Change admin credentials (emergency admin only)
app.post('/api/change-admin', authenticateToken, async (req, res) => {
  try {
    if (!req.user.isEmergencyAdmin) {
      return res.status(403).json({ error: 'Only emergency admin can perform this action' });
    }

    const { newEmail, newPassword } = req.body;

    if (!newEmail || !newEmail.endsWith('@kws.go.ke')) {
      return res.status(400).json({ error: 'Valid KWS email required' });
    }

    const adminIndex = users.findIndex(u => u.role === 'admin');
    if (adminIndex === -1) {
      return res.status(404).json({ error: 'Admin user not found' });
    }

    // Check if new email already exists
    if (users.find(u => u.email === newEmail && u.id !== users[adminIndex].id)) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    users[adminIndex] = {
      ...users[adminIndex],
      email: newEmail,
      password: bcrypt.hashSync(newPassword, 10),
      updatedAt: new Date().toISOString(),
      updatedBy: req.user.email
    };

    res.json({ message: 'Admin credentials updated successfully' });
  } catch (error) {
    console.error('Admin change error:', error);
    res.status(500).json({ error: 'Failed to change admin credentials' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const sslOptions = {
  key: fs.readFileSync(path.join(__dirname, 'localhost-key.pem')),
  cert: fs.readFileSync(path.join(__dirname, 'localhost.pem')),
};

https.createServer(sslOptions, app).listen(PORT, () => {
  console.log(`Server running at https://localhost:${PORT}`);
  console.log(`Emergency Admin Email: ${process.env.EMERGENCY_ADMIN_EMAIL}`);
});

// Global error handler (returns JSON) — should be after routes and before server starts in case of middleware errors
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err && err.stack ? err.stack : err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: (err && err.message) ? err.message : 'Internal Server Error' });
});
