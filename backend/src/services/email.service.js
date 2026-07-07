import { resend } from "../utils/resend.js";
import dotenv from "dotenv";

dotenv.config();

export const sendOtpEmail = async (email, otp) => {
  try {
    const response = await resend.emails.send({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "Login Verification Code - CryonixIT",
      html: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Login Verification</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F7F9FD; font-family: 'Inter', system-ui, -apple-system, sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F7F9FD; padding: 40px 10px;">
    <tr>
      <td align="center">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 500px; background-color: #ffffff; border-radius: 20px; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05); overflow: hidden; border: 1px border #E2E8F0;">
          <!-- Header/Accent Bar -->
          <tr>
            <td style="background-color: #000824; padding: 32px 40px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 800; tracking-wide: -0.025em;">CryonixIT</h1>
              <p style="margin: 4px 0 0 0; color: #94A3B8; font-size: 12px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em;">Billing & Inventory</p>
            </td>
          </tr>
          <!-- Body Content -->
          <tr>
            <td style="padding: 40px 40px 32px 40px;">
              <h2 style="margin: 0 0 16px 0; color: #0F172A; font-size: 18px; font-weight: 700; text-align: center;">Verify Your Login</h2>
              <p style="margin: 0 0 24px 0; color: #64748B; font-size: 14px; line-height: 1.5; text-align: center;">
                You requested a verification code to access your account. Please use the secure one-time password (OTP) below to finish signing in.
              </p>
              
              <!-- OTP Box -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 24px;">
                <tr>
                  <td align="center">
                    <div style="background-color: #F4F6FC; border: 1px solid #E9EEFF; border-radius: 12px; padding: 18px 30px; display: inline-block;">
                      <span style="font-family: 'Courier New', Courier, monospace; font-size: 32px; font-weight: 800; color: #000824; letter-spacing: 6px; padding-left: 6px;">${otp}</span>
                    </div>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 24px 0; color: #94A3B8; font-size: 12px; line-height: 1.5; text-align: center; font-style: italic;">
                This verification code is valid for <strong>10 minutes</strong> and can only be used once.
              </p>
              
              <hr style="border: 0; border-top: 1px solid #EEF2F7; margin: 0 0 24px 0;" />

              <p style="margin: 0; color: #64748B; font-size: 12px; line-height: 1.6; text-align: center;">
                If you did not make this request, you can safely ignore this email. Your password is secure and no action is required.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: #FAFBFC; padding: 24px 40px; text-align: center; border-top: 1px solid #EEF2F7;">
              <p style="margin: 0; color: #94A3B8; font-size: 11px;">
                &copy; 2026 CryonixIT. All rights reserved.
              </p>
              <p style="margin: 4px 0 0 0; color: #94A3B8; font-size: 11px;">
                This is an automated system email. Please do not reply.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
    });

    return response;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
