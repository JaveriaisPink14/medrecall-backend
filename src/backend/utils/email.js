import nodemailer from "nodemailer";

// ============================
// EMAIL TRANSPORTER
// ============================
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// ============================
// SEND EMAIL
// ============================
export const sendEmail = async (to, subject, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"MedRecall" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    console.log("✅ Email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Email error:", error);
    return { success: false, error: error.message };
  }
};

// ============================
// SEND VERIFICATION OTP
// ============================
export const sendVerificationOTP = async (email, otp) => {
  const html = `
    <h1>Verify Your Email</h1>
    <p>Your verification code is:</p>
    <h2 style="color: #4CAF50; font-size: 32px;">${otp}</h2>
    <p>This code will expire in 10 minutes.</p>
    <p>If you didn't request this, please ignore this email.</p>
  `;
  
  return await sendEmail(email, "Verify Your Email - MedRecall", html);
};

// ============================
// SEND PASSWORD RESET LINK
// ============================
export const sendPasswordResetLink = async (email, resetToken) => {
  const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  
  const html = `
    <h1>Reset Your Password</h1>
    <p>Click the link below to reset your password:</p>
    <a href="${resetLink}" style="background: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
      Reset Password
    </a>
    <p>This link will expire in 1 hour.</p>
    <p>If you didn't request this, please ignore this email.</p>
  `;
  
  return await sendEmail(email, "Reset Password - MedRecall", html);
};

// ============================
// SEND MAGIC LINK (Optional)
// ============================
export const sendMagicLink = async (email, magicToken) => {
  const magicLink = `${process.env.FRONTEND_URL}/auth/magic-login?token=${magicToken}`;
  
  const html = `
    <h1>Login to MedRecall</h1>
    <p>Click the link below to login:</p>
    <a href="${magicLink}" style="background: #2196F3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
      Login to MedRecall
    </a>
    <p>This link will expire in 15 minutes.</p>
  `;
  
  return await sendEmail(email, "Login Link - MedRecall", html);
};