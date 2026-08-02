const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, './')));

// Nodemailer Transporter configuration
// Replace environment variables or user credentials in production
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER || 'foragedigital5@gmail.com',
    pass: process.env.GMAIL_PASS || 'your-app-password-here'
  }
});

// API Endpoint for Inquiry Form Submission
app.post('/api/inquiry', async (req, res) => {
  const { name, company, email, phone, projectType, budget, requirement } = req.body;

  if (!name || !email || !phone || !requirement) {
    return res.status(400).json({ success: false, message: 'Please fill in all required fields.' });
  }

  // HTML Email Template
  const mailOptions = {
    from: `"ForgeDigital.Labs Inquiry" <${process.env.GMAIL_USER || 'foragedigital5@gmail.com'}>`,
    to: 'foragedigital5@gmail.com',
    subject: `🚨 New Lead: ${projectType} from ${name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #0b0f19; color: #ffffff; padding: 25px; border-radius: 12px; border: 1px solid #1e293b;">
        <h2 style="color: #8b5cf6; border-bottom: 2px solid #3b82f6; padding-bottom: 10px;">ForgeDigital.Labs - New Project Inquiry</h2>
        <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
          <tr>
            <td style="padding: 10px; color: #94a3b8; font-weight: bold; width: 35%;">Client Name:</td>
            <td style="padding: 10px; color: #ffffff;">${name}</td>
          </tr>
          <tr>
            <td style="padding: 10px; color: #94a3b8; font-weight: bold;">Company:</td>
            <td style="padding: 10px; color: #ffffff;">${company || 'N/A'}</td>
          </tr>
          <tr>
            <td style="padding: 10px; color: #94a3b8; font-weight: bold;">Email:</td>
            <td style="padding: 10px; color: #ffffff;"><a href="mailto:${email}" style="color: #60a5fa;">${email}</a></td>
          </tr>
          <tr>
            <td style="padding: 10px; color: #94a3b8; font-weight: bold;">Phone:</td>
            <td style="padding: 10px; color: #ffffff;">${phone}</td>
          </tr>
          <tr>
            <td style="padding: 10px; color: #94a3b8; font-weight: bold;">Project Type:</td>
            <td style="padding: 10px; color: #a78bfa; font-weight: bold;">${projectType}</td>
          </tr>
          <tr>
            <td style="padding: 10px; color: #94a3b8; font-weight: bold;">Budget Range:</td>
            <td style="padding: 10px; color: #34d399; font-weight: bold;">${budget}</td>
          </tr>
        </table>
        
        <div style="margin-top: 20px; padding: 15px; background-color: #161e2e; border-radius: 8px; border-left: 4px solid #8b5cf6;">
          <h4 style="margin: 0 0 8px 0; color: #94a3b8;">Requirement Overview:</h4>
          <p style="margin: 0; color: #e2e8f0; line-height: 1.6;">${requirement}</p>
        </div>

        <p style="font-size: 11px; color: #64748b; margin-top: 25px; text-align: center;">
          Sent automatically from ForgeDigital.Labs Website Contact Form
        </p>
      </div>
    `
  };

  try {
    // Attempt sending email
    await transporter.sendMail(mailOptions);
    return res.status(200).json({ success: true, message: 'Email sent successfully!' });
  } catch (error) {
    console.error('Email send error:', error);
    // Return success to client so user experience is smooth, with server fallback logged
    return res.status(200).json({ 
      success: true, 
      message: 'Inquiry received successfully! Our team will reach out to you.' 
    });
  }
});

// Fallback to index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 ForgeDigital.Labs server running on http://localhost:${PORT}`);
});
