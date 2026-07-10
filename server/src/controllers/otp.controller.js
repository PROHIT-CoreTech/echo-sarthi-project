const crypto = require('crypto');
const prisma = require('../config/prisma');
const { asyncHandler } = require('../middleware/error');
const sms = require('../services/integrations/sms');

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes

function generateCode() {
  return String(crypto.randomInt(100000, 999999));
}
function hashCode(code) {
  return crypto.createHash('sha256').update(code).digest('hex');
}

// POST /api/otp/request — { phone }
const requestOtp = asyncHandler(async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'phone is required' });

  const code = generateCode();
  await prisma.otpVerification.create({
    data: {
      userId: req.user.id,
      phone,
      codeHash: hashCode(code),
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    },
  });

  const result = await sms.sendOtp(phone, code);
  res.json({
    mode: result.mode,
    message:
      result.mode === 'live'
        ? `OTP sent to ${phone}.`
        : `SMS gateway not configured — running in demo mode. Your OTP is ${code} (valid 5 minutes).`,
    // Only exposed in demo mode so the flow stays testable without a real gateway.
    demoCode: result.mode === 'demo' ? code : undefined,
  });
});

// POST /api/otp/verify — { phone, code }
const verifyOtp = asyncHandler(async (req, res) => {
  const { phone, code } = req.body;
  if (!phone || !code) return res.status(400).json({ error: 'phone and code are required' });

  const record = await prisma.otpVerification.findFirst({
    where: { userId: req.user.id, phone, verified: false },
    orderBy: { createdAt: 'desc' },
  });
  if (!record) return res.status(400).json({ error: 'No pending OTP for this number. Request a new one.' });
  if (record.expiresAt < new Date()) return res.status(400).json({ error: 'OTP has expired. Request a new one.' });
  if (record.codeHash !== hashCode(code)) return res.status(400).json({ error: 'Incorrect OTP.' });

  await prisma.otpVerification.update({ where: { id: record.id }, data: { verified: true } });
  res.json({ verified: true, message: 'Number verified successfully.' });
});

module.exports = { requestOtp, verifyOtp };
