/**
 * Abstract Notification Service System
 * Pluggable Providers: InApp, Email, SMS, WhatsApp
 */
class NotificationService {
  async notifyUser(userId, { title, message, type = 'info' }) {
    console.log(`🔔 [In-App Notification] To User #${userId}: [${title}] ${message}`);
    // Future extension: Save to in_app_notifications table or emit via WebSockets / Push
    return { success: true, timestamp: new Date() };
  }

  async sendEmail(toEmail, subject, content) {
    console.log(`📧 [Future Email Hook] To: ${toEmail} | Subject: ${subject}`);
    return { success: true, provider: 'Nodemailer/SMTP Stub' };
  }

  async sendSMS(phoneNumber, message) {
    console.log(`📱 [Future SMS Hook] To: ${phoneNumber} | Msg: ${message}`);
    return { success: true, provider: 'SMS Gateway Stub' };
  }
}

export default new NotificationService();
