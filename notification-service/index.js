require('dotenv').config();
const express    = require('express');
const nodemailer = require('nodemailer');
const cors       = require('cors');

const app  = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// ── Email transporter ────────────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'sandbox.smtp.mailtrap.io',
  port: parseInt(process.env.MAIL_PORT) || 2525,
  auth: {
    user: process.env.MAIL_USER || '',
    pass: process.env.MAIL_PASS || '',
  },
});

// Verify on startup
transporter.verify((error) => {
  if (error) console.warn('⚠️  Email transporter not configured:', error.message);
  else       console.log('✅ Email transporter ready');
});

// ── Auth middleware ───────────────────────────────────────────────────────────
const authMiddleware = (req, res, next) => {
  const key = req.headers['x-service-key'];
  if (key !== process.env.SERVICE_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// ── Email templates ───────────────────────────────────────────────────────────
const templates = {

  welcome: ({ name, email }) => ({
    to: email,
    subject: '🎓 Welcome to LearnSphere!',
    html: `
      <div style="font-family:Segoe UI,sans-serif;max-width:600px;margin:auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.1)">
        <div style="background:linear-gradient(135deg,#1a1a2e,#6C3EB8);padding:40px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:2rem">Learn<span style="color:#F4A20A">Sphere</span></h1>
        </div>
        <div style="padding:40px">
          <h2 style="color:#1a1a2e">Welcome, ${name}! 🎉</h2>
          <p style="color:#374151;line-height:1.6">Your LearnSphere account is ready. Start exploring expert-led courses and build real-world skills.</p>
          <a href="http://localhost:3000/courses" style="display:inline-block;background:#6C3EB8;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0">Browse Courses →</a>
          <p style="color:#9ca3af;font-size:.85rem;margin-top:32px">Happy learning!<br><strong>The LearnSphere Team</strong></p>
        </div>
      </div>
    `,
  }),

  enrollment: ({ name, email, course_title }) => ({
    to: email,
    subject: `📚 You're enrolled in ${course_title}`,
    html: `
      <div style="font-family:Segoe UI,sans-serif;max-width:600px;margin:auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.1)">
        <div style="background:linear-gradient(135deg,#1a1a2e,#6C3EB8);padding:40px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:2rem">Learn<span style="color:#F4A20A">Sphere</span></h1>
        </div>
        <div style="padding:40px">
          <h2 style="color:#1a1a2e">Enrollment Confirmed! 🎓</h2>
          <p style="color:#374151;line-height:1.6">Hi <strong>${name}</strong>, you are now enrolled in:</p>
          <div style="background:#EDE7F6;border-left:4px solid #6C3EB8;padding:16px 20px;border-radius:8px;margin:16px 0">
            <strong style="color:#1a1a2e;font-size:1.1rem">${course_title}</strong>
          </div>
          <p style="color:#374151">You now have full access to all lessons, quizzes, and assignments. Complete the course to earn your certificate!</p>
          <a href="http://localhost:3000/dashboard" style="display:inline-block;background:#6C3EB8;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0">Start Learning →</a>
        </div>
      </div>
    `,
  }),

  certificate: ({ name, email, course_title, cert_number }) => ({
    to: email,
    subject: `🏆 Certificate Earned — ${course_title}`,
    html: `
      <div style="font-family:Segoe UI,sans-serif;max-width:600px;margin:auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.1)">
        <div style="background:linear-gradient(135deg,#1a1a2e,#6C3EB8);padding:40px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:2rem">Learn<span style="color:#F4A20A">Sphere</span></h1>
        </div>
        <div style="padding:40px;text-align:center">
          <div style="font-size:4rem">🏆</div>
          <h2 style="color:#1a1a2e">Congratulations, ${name}!</h2>
          <p style="color:#374151;line-height:1.6">You have successfully completed:</p>
          <div style="background:linear-gradient(135deg,#fffbf0,#fef3c7);border:2px solid #F4A20A;padding:20px;border-radius:12px;margin:16px 0">
            <strong style="color:#1a1a2e;font-size:1.2rem">${course_title}</strong><br>
            <span style="color:#9ca3af;font-size:.85rem;margin-top:8px;display:block">Certificate No: ${cert_number}</span>
          </div>
          <p style="color:#374151">Your certificate is ready. Log in to download it.</p>
          <a href="http://localhost:3000/certificates" style="display:inline-block;background:#F4A20A;color:#1a1a2e;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:700;margin:16px 0">Download Certificate →</a>
        </div>
      </div>
    `,
  }),

  reminder: ({ name, email, course_title }) => ({
    to: email,
    subject: `⏰ Keep going! Continue your ${course_title} course`,
    html: `
      <div style="font-family:Segoe UI,sans-serif;max-width:600px;margin:auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.1)">
        <div style="background:linear-gradient(135deg,#1a1a2e,#6C3EB8);padding:40px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:2rem">Learn<span style="color:#F4A20A">Sphere</span></h1>
        </div>
        <div style="padding:40px">
          <h2 style="color:#1a1a2e">Don't give up, ${name}! 💪</h2>
          <p style="color:#374151;line-height:1.6">You're making great progress in <strong>${course_title}</strong>. Keep the momentum going — you're closer to your certificate than you think!</p>
          <a href="http://localhost:3000/dashboard" style="display:inline-block;background:#6C3EB8;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;margin:16px 0">Continue Learning →</a>
        </div>
      </div>
    `,
  }),
};

// ── Routes ───────────────────────────────────────────────────────────────────

// Health check (no auth required)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'LearnSphere Notification Service', time: new Date().toISOString() });
});

// Send notification
app.post('/notify', authMiddleware, async (req, res) => {
  const { userId, type, title, body, email, ...extra } = req.body;

  console.log(`📬 Notification [${type}] → User ${userId}: ${title}`);

  // If email provided, send via email
  if (email && templates[type]) {
    try {
      const mailOptions = templates[type]({ name: extra.name || title, email, ...extra });
      await transporter.sendMail({
        from: `"${process.env.MAIL_FROM_NAME || 'LearnSphere'}" <${process.env.MAIL_FROM || 'noreply@learnsphere.com'}>`,
        ...mailOptions,
      });
      console.log(`✅ Email sent to ${email} [${type}]`);
      return res.json({ status: 'sent', email });
    } catch (err) {
      console.error(`❌ Email failed:`, err.message);
      return res.json({ status: 'queued', note: 'Email send failed — check SMTP config', error: err.message });
    }
  }

  // No email — just log it (in-app notification handled by Laravel)
  res.json({ status: 'logged', note: 'In-app notification stored by Laravel' });
});

// Batch reminder endpoint
app.post('/send-reminders', authMiddleware, async (req, res) => {
  const { students } = req.body; // [{ name, email, course_title }]
  if (!Array.isArray(students) || students.length === 0) {
    return res.status(400).json({ error: 'students array required' });
  }

  const results = [];
  for (const student of students) {
    try {
      const mail = templates.reminder(student);
      await transporter.sendMail({
        from: `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_FROM}>`,
        ...mail,
      });
      results.push({ email: student.email, status: 'sent' });
    } catch (err) {
      results.push({ email: student.email, status: 'failed', error: err.message });
    }
  }

  res.json({ status: 'done', results });
});

// Test email endpoint
app.post('/test-email', authMiddleware, async (req, res) => {
  const { to } = req.body;
  if (!to) return res.status(400).json({ error: 'to email required' });
  try {
    await transporter.sendMail({
      from: `"LearnSphere" <${process.env.MAIL_FROM}>`,
      to,
      subject: '✅ LearnSphere Notification Service — Test Email',
      html: '<h2>Test email working!</h2><p>Your notification service is configured correctly.</p>',
    });
    res.json({ status: 'sent', to });
  } catch (err) {
    res.status(500).json({ status: 'failed', error: err.message });
  }
});

// ── Start server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 LearnSphere Notification Service running on http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   Key:    ${process.env.SERVICE_KEY}\n`);
});
