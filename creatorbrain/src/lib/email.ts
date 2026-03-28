const RESEND_API = 'https://api.resend.com/emails';
const FROM = 'CreatorBrain <noreply@creatorbrain.online>';

async function sendEmail(to: string, subject: string, html: string) {
  const res = await fetch(RESEND_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
    },
    body: JSON.stringify({ from: FROM, to, subject, html }),
  });
  if (!res.ok) throw new Error(`Email failed: ${await res.text()}`);
  return res.json();
}

export async function sendStaffWelcomeEmail(
  email: string, name: string, role: string, tempPassword: string
) {
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:auto;padding:32px;background:#07071a;color:#f0f0ff;border-radius:12px">
      <div style="font-size:28px;margin-bottom:16px">🧠 CreatorBrain</div>
      <h2 style="color:#a78bfa;margin-bottom:8px">You've been added to the team</h2>
      <p style="color:#9090c0;margin-bottom:24px">Hi ${name}, your staff account has been created with the <strong style="color:#f0f0ff">${role}</strong> role.</p>
      <div style="background:#0b0b1f;border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:20px;margin-bottom:24px">
        <p style="margin:0 0 8px;font-size:12px;color:#484878;text-transform:uppercase;letter-spacing:.5px">Login Credentials</p>
        <p style="margin:0 0 4px"><strong>Email:</strong> ${email}</p>
        <p style="margin:0 0 16px"><strong>Temporary Password:</strong> <code style="background:#1c1c40;padding:3px 8px;border-radius:5px">${tempPassword}</code></p>
        <p style="font-size:12px;color:#f04060;margin:0">⚠️ Change your password immediately after first login.</p>
      </div>
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin" style="display:inline-block;background:linear-gradient(90deg,#4c1d95,#6c3ce1);color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:700">Login to Admin →</a>
    </div>
  `;
  return sendEmail(email, '🧠 CreatorBrain — Your Staff Account is Ready', html);
}

export async function sendPasswordResetEmail(email: string, resetUrl: string) {
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:auto;padding:32px;background:#07071a;color:#f0f0ff;border-radius:12px">
      <div style="font-size:28px;margin-bottom:16px">🧠 CreatorBrain</div>
      <h2 style="color:#a78bfa;margin-bottom:8px">Reset your password</h2>
      <p style="color:#9090c0;margin-bottom:24px">Click the button below to reset your password. This link expires in 1 hour.</p>
      <a href="${resetUrl}" style="display:inline-block;background:linear-gradient(90deg,#4c1d95,#6c3ce1);color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:700">Reset Password →</a>
      <p style="color:#484878;font-size:12px;margin-top:20px">If you didn't request this, ignore this email.</p>
    </div>
  `;
  return sendEmail(email, '🔒 CreatorBrain — Password Reset', html);
}

export async function sendAccountSuspendedEmail(email: string, name: string, reason?: string) {
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:auto;padding:32px;background:#07071a;color:#f0f0ff;border-radius:12px">
      <div style="font-size:28px;margin-bottom:16px">🧠 CreatorBrain</div>
      <h2 style="color:#f04060;margin-bottom:8px">Your account has been suspended</h2>
      <p style="color:#9090c0;margin-bottom:16px">Hi ${name}, your CreatorBrain account has been temporarily suspended.</p>
      ${reason ? `<p style="color:#9090c0">Reason: ${reason}</p>` : ''}
      <p style="color:#9090c0">Contact <a href="mailto:support@creatorbrain.online" style="color:#a78bfa">support@creatorbrain.online</a> if you believe this is an error.</p>
    </div>
  `;
  return sendEmail(email, '⚠️ CreatorBrain — Account Suspended', html);
}

export async function sendSubscriptionConfirmEmail(
  email: string, name: string, plan: string, amount: string
) {
  const html = `
    <div style="font-family:sans-serif;max-width:520px;margin:auto;padding:32px;background:#07071a;color:#f0f0ff;border-radius:12px">
      <div style="font-size:28px;margin-bottom:16px">🧠 CreatorBrain</div>
      <h2 style="color:#00d68f;margin-bottom:8px">Subscription Confirmed ✓</h2>
      <p style="color:#9090c0;margin-bottom:24px">Hi ${name}, your <strong style="color:#f0f0ff">${plan} Plan</strong> is now active!</p>
      <div style="background:#0b0b1f;border:1px solid rgba(0,214,143,.2);border-radius:10px;padding:16px;margin-bottom:24px">
        <p style="margin:0 0 4px">Plan: <strong>${plan}</strong></p>
        <p style="margin:0">Amount: <strong>${amount}</strong></p>
      </div>
      <a href="${process.env.NEXT_PUBLIC_APP_URL}" style="display:inline-block;background:linear-gradient(90deg,#4c1d95,#6c3ce1);color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:700">Start Creating →</a>
    </div>
  `;
  return sendEmail(email, '🎉 CreatorBrain — Welcome to ' + plan, html);
}
