export async function sendBrevoOtpEmail(params: {
  toEmail: string;
  toName: string;
  otp: string;
}): Promise<{ sent: boolean; mode: 'brevo' | 'dev-console'; error?: string }> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || 'noreply@gotocodes.vercel.app';
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || 'gotoresume';

  if (!apiKey) {
    console.log(`[gotoresume][DEV OTP] Email: ${params.toEmail} | OTP: ${params.otp}`);
    return { sent: true, mode: 'dev-console' };
  }

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: params.toEmail, name: params.toName }],
        subject: 'Your gotoresume Password Reset OTP',
        htmlContent: `
          <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:28px;background:#0b1020;color:#e2e8f0;border-radius:16px;border:1px solid #1e293b;">
            <h2 style="margin:0 0 8px;color:#ffffff;">gotoresume</h2>
            <p style="color:#94a3b8;font-size:14px;margin:0 0 20px;">Role-Precision ATS Resume Checker</p>
            <p style="font-size:15px;line-height:1.6;">Hi ${params.toName},</p>
            <p style="font-size:15px;line-height:1.6;">Use the 6-digit OTP below to reset your password. It expires in <strong>10 minutes</strong>.</p>
            <div style="margin:24px 0;padding:18px;text-align:center;background:#111827;border:1px solid #4f46e5;border-radius:12px;font-size:32px;font-weight:700;letter-spacing:8px;color:#ffffff;">
              ${params.otp}
            </div>
            <p style="color:#94a3b8;font-size:13px;">If you did not request this password reset, you can safely ignore this email.</p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('[gotoresume] Brevo API error:', res.status, errText);
      return { sent: false, mode: 'brevo', error: errText };
    }
    console.log(`[gotoresume] Brevo OTP email sent to ${params.toEmail}`);
    return { sent: true, mode: 'brevo' };
  } catch (err) {
    return {
      sent: false,
      mode: 'brevo',
      error: err instanceof Error ? err.message : 'Brevo request failed',
    };
  }
}
