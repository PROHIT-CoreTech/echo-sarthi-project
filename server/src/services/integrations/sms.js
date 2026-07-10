/**
 * SMS / WhatsApp OTP delivery adapter — same demo/live pattern as the
 * marketplace adapters (amazon.js, flipkart.js, meesho.js).
 *
 * Fill SMS_API_KEY + SMS_SENDER_ID in server/.env to go live (e.g. with
 * MSG91, Twilio, or any WhatsApp Business API provider). Until then, OTPs
 * are generated and verified for real server-side, but the "send" step is
 * a no-op — the demo surfaces the code directly so the flow stays testable.
 */
const axios = require('axios');

function isConfigured() {
  return Boolean(process.env.SMS_API_KEY && process.env.SMS_SENDER_ID);
}

/** Send an OTP SMS. Returns { sent: boolean, mode: 'live'|'demo' }. */
async function sendOtp(phone, code) {
  if (!isConfigured()) {
    return { sent: false, mode: 'demo' };
  }
  // Example shape for a generic SMS gateway — adjust to your provider's API.
  await axios.post(process.env.SMS_API_ENDPOINT || 'https://api.msg91.com/api/v5/otp', {
    mobile: phone,
    otp: code,
    sender: process.env.SMS_SENDER_ID,
    authkey: process.env.SMS_API_KEY,
  });
  return { sent: true, mode: 'live' };
}

module.exports = { platform: 'sms', isConfigured, sendOtp };
