import nodemailer from "nodemailer";

const createTransporter = () => {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

/**
 * Send an email reply from admin to customer
 * @param {Object} options
 * @param {string} options.to - Customer's email
 * @param {string} options.customerName - Customer's name
 * @param {string} options.subject - Email subject
 * @param {string} options.replyMessage - Admin's reply text
 * @param {string} options.originalMessage - Customer's original message
 */
const sendReplyEmail = async ({
  to,
  customerName,
  subject,
  replyMessage,
  originalMessage,
}) => {
  const transporter = createTransporter();

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #FEFAF5; }
        .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
        .header { background: linear-gradient(135deg, #8B2252, #D4A853); padding: 32px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: 1px; }
        .header p { color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px; }
        .body { padding: 32px; }
        .greeting { color: #1A1A2E; font-size: 18px; margin-bottom: 16px; }
        .reply-box { background: #F8E8E0; border-left: 4px solid #8B2252; padding: 20px; border-radius: 0 8px 8px 0; margin: 20px 0; color: #1A1A2E; line-height: 1.7; }
        .original-box { background: #f5f5f5; border-left: 4px solid #ccc; padding: 16px; border-radius: 0 8px 8px 0; margin: 20px 0; color: #666; font-size: 14px; line-height: 1.6; }
        .original-label { font-size: 12px; color: #999; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
        .footer { background: #1A1A2E; padding: 24px; text-align: center; }
        .footer p { color: rgba(255,255,255,0.6); margin: 4px 0; font-size: 13px; }
        .footer a { color: #D4A853; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🌸 weDecore</h1>
          <p>Making Every Moment Beautiful</p>
        </div>
        <div class="body">
          <p class="greeting">Dear ${customerName},</p>
          <p style="color: #555; line-height: 1.6;">Thank you for reaching out to us. Here is our response to your inquiry:</p>
          
          <div class="reply-box">
            ${replyMessage.replace(/\n/g, "<br>")}
          </div>

          <div class="original-label">Your Original Message</div>
          <div class="original-box">
            ${originalMessage.replace(/\n/g, "<br>")}
          </div>

          <p style="color: #555; line-height: 1.6;">
            If you have any further questions, feel free to reply to this email or contact us directly.
          </p>
          <p style="color: #1A1A2E; font-weight: 600; margin-top: 24px;">
            Warm regards,<br>
            <span style="color: #8B2252;">The weDecore Team</span>
          </p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} weDecore. All rights reserved.</p>
          <p><a href="https://wedecore.netlify.app">weDecore website</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"weDecore" <${process.env.EMAIL_USER}>`,
    to,
    subject: subject || "Reply from weDecore - Your Decoration Inquiry",
    html: htmlContent,
    replyTo: process.env.EMAIL_USER,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`✅ Email sent: ${info.messageId}`);
  return info;
};

export { sendReplyEmail };
export default createTransporter;
