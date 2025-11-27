// server.js (full file — includes fraud detection + admin support + seeding)
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');

const app = express();

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:3000";
const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/payaura";
const JWT_SECRET = process.env.JWT_SECRET || 'payaura_secret';

// --- Fraud detection config (per your last request) ---
const HIGH_VALUE_THRESHOLD = Number(process.env.HIGH_VALUE_THRESHOLD) || 100000; // ₹100,000 (>= 6 digits)
const REPEAT_COUNT_THRESHOLD = Number(process.env.REPEAT_COUNT_THRESHOLD) || 5;   // 5 or more repeats
const HISTORY_WINDOW_HOURS = Number(process.env.HISTORY_WINDOW_HOURS) || 24;     // lookback window in hours

// --- Middleware ---
app.use(cors({
  origin: FRONTEND_ORIGIN,
  credentials: true
}));
app.options('*', cors({ origin: FRONTEND_ORIGIN, credentials: true }));
app.use(cookieParser());
app.use(bodyParser.json());

// --- Schemas & Models ---
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  balance: { type: Number, default: 0 },
  flagged: { type: Boolean, default: false },
  isAdmin: { type: Boolean, default: false }
}, { timestamps: true });

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['CREDIT', 'DEBIT'], required: true },
  description: { type: String, default: '' }
}, { timestamps: true });

const purchaseSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  points: { type: Number, required: true },
  amount_paid: { type: Number, required: true }
}, { timestamps: true });

const flagSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: true },
  transactions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' }],
  createdAt: { type: Date, default: Date.now },
  resolved: { type: Boolean, default: false },
  resolvedAt: Date,
  resolvedBy: String
}, { timestamps: true });

const warningSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Transaction = mongoose.model('Transaction', transactionSchema);
const Purchase = mongoose.model('Purchase', purchaseSchema);
const Flag = mongoose.model('Flag', flagSchema);
const Warning = mongoose.model('Warning', warningSchema);

// --- Helpers ---
function sendTokenAsCookie(res, token) {
  const cookieOptions = {
    httpOnly: true,
    sameSite: 'lax',
    // secure: true, // enable in production with HTTPS
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  };
  res.cookie('payaura_token', token, cookieOptions);
}

function authMiddleware(req, res, next) {
  // Allow preflight to pass through
  if (req.method === 'OPTIONS') return next();

  // Try Authorization header then cookie
  let token = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies && req.cookies.payaura_token) {
    token = req.cookies.payaura_token;
  }

  if (!token) return res.status(401).json({ error: 'No token' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.id;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Admin-only middleware (requires authMiddleware to run first)
async function adminOnlyMiddleware(req, res, next) {
  try {
    if (!req.userId) return res.status(401).json({ error: 'Not authenticated' });
    const user = await User.findById(req.userId).select('isAdmin');
    if (!user || !user.isAdmin) return res.status(403).json({ error: 'Admin only' });
    next();
  } catch (err) {
    console.error('adminOnly error', err);
    res.status(500).json({ error: 'Server error' });
  }
}

// --- Fraud detection helpers ---
function isSuspiciousHour(date) {
  // server local time
  const h = date.getHours();
  // suspicious hours: 21:00 .. 23:59 OR 0:00 .. 5:59
  return (h >= 21) || (h < 6);
}

async function checkAndFlagFraud(userId, txId, amount, txDate) {
  try {
    if (Number(amount) < HIGH_VALUE_THRESHOLD) return false;
    if (!isSuspiciousHour(txDate)) return false;

    const since = new Date(Date.now() - HISTORY_WINDOW_HOURS * 3600 * 1000);

    const count = await Transaction.countDocuments({
      user: userId,
      amount: { $gte: HIGH_VALUE_THRESHOLD },
      createdAt: { $gte: since }
    });

    const countWithThis = count + 1;

    if (countWithThis < REPEAT_COUNT_THRESHOLD) return false;

    const reason = `High-frequency high-value transactions during suspicious hours (amount≥${HIGH_VALUE_THRESHOLD}, ${countWithThis} in last ${HISTORY_WINDOW_HOURS}h)`;

    const flag = await Flag.create({
      user: userId,
      reason,
      transactions: [txId]
    });

    await User.findByIdAndUpdate(userId, { $set: { flagged: true } });

    const warningMsg = `Security notice: Your account activity has been flagged for review due to unusual transactions. ${reason}.`;
    await Warning.create({ user: userId, message: warningMsg });

    return { flagged: true, flagId: flag._id, message: warningMsg };
  } catch (err) {
    console.error("Fraud check error:", err);
    return false;
  }
}

// --- Routes ---

// Health
app.get('/', (req, res) => res.json({ ok: true }));

// Register
app.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) return res.status(400).json({ error: 'Email exists' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), passwordHash });

    const token = jwt.sign({ id: user._id }, JWT_SECRET);
    sendTokenAsCookie(res, token);

    return res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, balance: user.balance, isAdmin: user.isAdmin } });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Login (returns isAdmin flag in response)
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing fields' });

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id }, JWT_SECRET);
    sendTokenAsCookie(res, token);

    return res.json({ user: { id: user._id, name: user.name, email: user.email, balance: user.balance, isAdmin: user.isAdmin } });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Logout
app.post('/logout', (req, res) => {
  res.clearCookie('payaura_token', { httpOnly: true, sameSite: 'lax' });
  res.json({ ok: true });
});

// Whoami
app.get('/whoami', authMiddleware, async (req, res) => {
  try {
    const u = await User.findById(req.userId).select('name email balance flagged isAdmin');
    if (!u) return res.status(404).json({ error: 'User not found' });
    res.json({ user: u });
  } catch (err) {
    console.error('whoami error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Balance
app.get('/balance', authMiddleware, async (req, res) => {
  try {
    const u = await User.findById(req.userId).select('balance');
    if (!u) return res.status(404).json({ error: 'User not found' });
    res.json({ balance: u.balance });
  } catch (err) {
    console.error('Balance error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Buy points (credit) — with fraud check
app.post('/buy', authMiddleware, async (req, res) => {
  const session = await mongoose.startSession();
  let createdTxId = null;
  try {
    const { points, amount_paid } = req.body;
    if (points == null) return res.status(400).json({ error: 'Missing fields' });

    let updatedBalance;
    await session.withTransaction(async () => {
      const user = await User.findById(req.userId).session(session);
      if (!user) throw new Error('User not found');

      user.balance += Number(points);
      await user.save({ session });

      await Purchase.create([{ user: user._id, points: Number(points), amount_paid: Number(amount_paid || 0) }], { session });

      const txDocs = await Transaction.create([{
        user: user._id,
        amount: Number(points),
        type: 'CREDIT',
        description: 'Buy points'
      }], { session });

      if (txDocs && txDocs.length > 0) createdTxId = txDocs[0]._id;

      updatedBalance = user.balance;
    });

    session.endSession();

    const fraudResult = await checkAndFlagFraud(req.userId, createdTxId, Number(points), new Date());

    if (fraudResult && fraudResult.flagged) {
      return res.json({ balance: updatedBalance, flagged: true, warning: fraudResult.message });
    }

    return res.json({ balance: updatedBalance });
  } catch (err) {
    session.endSession();
    console.error('Buy error:', err);
    return res.status(500).json({ error: err.message || 'Server error' });
  }
});

// Transfer points (atomic) — with fraud check on sender tx
app.post('/transfer', authMiddleware, async (req, res) => {
  const session = await mongoose.startSession();
  let senderTxId = null;
  try {
    const { toEmail, points, description } = req.body;
    if (!toEmail || points == null) return res.status(400).json({ error: 'Missing fields' });

    const pointsNum = Number(points);
    if (pointsNum <= 0) return res.status(400).json({ error: 'Invalid points' });

    let result;
    await session.withTransaction(async () => {
      const sender = await User.findById(req.userId).session(session);
      if (!sender) throw new Error('Sender not found');
      if (sender.balance < pointsNum) throw new Error('Insufficient balance');

      const receiver = await User.findOne({ email: toEmail.toLowerCase().trim() }).session(session);
      if (!receiver) throw new Error('Receiver not found');

      sender.balance -= pointsNum;
      receiver.balance += pointsNum;

      await sender.save({ session });
      await receiver.save({ session });

      const txDocs = await Transaction.create([
        { user: sender._id, amount: pointsNum, type: 'DEBIT', description: description || `Transfer to ${receiver.email}` },
        { user: receiver._id, amount: pointsNum, type: 'CREDIT', description: description || `Received from ${sender.email}` }
      ], { session });

      if (txDocs && txDocs.length > 0) {
        const s = txDocs.find(t => String(t.user) === String(sender._id) && t.type === 'DEBIT');
        senderTxId = s ? s._id : txDocs[0]._id;
      }

      result = { senderBalance: sender.balance, receiver: receiver.email };
    });

    session.endSession();

    const fraudResult = await checkAndFlagFraud(req.userId, senderTxId, pointsNum, new Date());

    if (fraudResult && fraudResult.flagged) {
      return res.json({ ...result, flagged: true, warning: fraudResult.message });
    }

    return res.json(result);
  } catch (err) {
    session.endSession();
    console.error('Transfer error:', err);
    return res.status(400).json({ error: err.message || 'Server error' });
  }
});

// Transactions for current user
app.get('/transactions', authMiddleware, async (req, res) => {
  try {
    const tx = await Transaction.find({ user: req.userId }).sort({ createdAt: -1 }).limit(200);
    res.json(tx);
  } catch (err) {
    console.error('Transactions error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Warnings for current user
app.get('/warnings', authMiddleware, async (req, res) => {
  try {
    const warnings = await Warning.find({ user: req.userId }).sort({ createdAt: -1 }).limit(50);
    res.json(warnings);
  } catch (err) {
    console.error('warnings error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// --- Admin endpoints (adminOnlyMiddleware) ---
app.get('/admin/flags', authMiddleware, adminOnlyMiddleware, async (req, res) => {
  try {
    const flags = await Flag.find({ resolved: false }).populate('user', 'name email flagged');
    res.json(flags);
  } catch (err) {
    console.error('admin flags error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/admin/flags/:id/resolve', authMiddleware, adminOnlyMiddleware, async (req, res) => {
  try {
    const id = req.params.id;
    const { resolvedBy } = req.body;
    const flag = await Flag.findByIdAndUpdate(id, { resolved: true, resolvedAt: new Date(), resolvedBy }, { new: true });
    if (!flag) return res.status(404).json({ error: 'Flag not found' });

    await User.findByIdAndUpdate(flag.user, { $set: { flagged: false } });

    res.json({ ok: true, flag });
  } catch (err) {
    console.error('resolve flag error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin: list all transactions (with user info)
app.get('/admin/transactions', authMiddleware, adminOnlyMiddleware, async (req, res) => {
  try {
    const tx = await Transaction.find().sort({ createdAt: -1 }).limit(1000).populate('user', 'name email flagged');
    res.json(tx);
  } catch (err) {
    console.error('admin transactions error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin: list all users
app.get('/admin/users', authMiddleware, adminOnlyMiddleware, async (req, res) => {
  try {
    const users = await User.find().select('name email balance flagged isAdmin createdAt').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    console.error('admin users error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// --- Connect & start, plus seed admin account ---
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('Mongo connected');

    // Seed admin account if not present
    try {
      const adminEmail = (process.env.ADMIN_EMAIL || 'neeta@gmail.com').toLowerCase();
      const adminPass = process.env.ADMIN_PASSWORD || '1234';
      let admin = await User.findOne({ email: adminEmail });
      if (!admin) {
        const passwordHash = await bcrypt.hash(adminPass, 10);
        admin = await User.create({ name: 'Admin', email: adminEmail, passwordHash, isAdmin: true, balance: 0 });
        console.log('Seeded admin user:', adminEmail);
      } else {
        // ensure isAdmin set
        if (!admin.isAdmin) {
          admin.isAdmin = true;
          await admin.save();
          console.log('Updated existing user to isAdmin:', adminEmail);
        }
      }
    } catch (seedErr) {
      console.error('Admin seed error:', seedErr);
    }

    app.listen(PORT, () => console.log('Server running on', PORT));
  })
  .catch(err => {
    console.error('Mongo connect error', err);
    process.exit(1);
  });
