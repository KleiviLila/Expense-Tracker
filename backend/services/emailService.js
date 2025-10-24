const SibApiV3Sdk = require('sib-api-v3-sdk');
const defaultClient = SibApiV3Sdk.ApiClient.instance;

// Configure API key authorization
const apiKey = defaultClient.authentications['api-key'];
apiKey.apiKey = process.env.BREVO_API_KEY;

const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

const sendBudgetAlert = async (totalExpenses, budgetLimit = 1000) => {
  try {
    // Check if email service is configured
    if (!process.env.BREVO_API_KEY) {
      console.log('❌ BREVO_API_KEY not configured');
      console.log(`📧 Budget alert would be sent: Total $${totalExpenses} exceeds $${budgetLimit}`);
      return { ok: false, error: 'Email service not configured' };
    }

    if (!process.env.ALERT_EMAIL) {
      console.log('❌ ALERT_EMAIL not configured');
      return { ok: false, error: 'Alert email not configured' };
    }

    console.log('📧 Attempting to send budget alert email...');

    const senderEmail = process.env.SENDER_EMAIL;
    const senderName = 'Expense Tracker';

    const sendSmtpEmail = {
      to: [{
        email: process.env.ALERT_EMAIL,
        name: 'Expense Tracker User'
      }],
      subject: `🚨 Budget Alert: Expenses exceeded $${budgetLimit}`,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #ff4444;">Budget Alert 🚨</h2>
          <p>Your expense tracker has detected that total expenses have exceeded the budget limit.</p>
          
          <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p><strong>Total Expenses:</strong> $${totalExpenses.toFixed(2)}</p>
            <p><strong>Budget Limit:</strong> $${budgetLimit}</p>
            <p><strong>Over Budget By:</strong> $${(totalExpenses - budgetLimit).toFixed(2)}</p>
          </div>
          
          <p>Please review your expenses in the Expense Tracker application.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #666; font-size: 12px;">This is an automated alert from your Expense Tracker.</p>
        </div>
      `,
      sender: {
        email: senderEmail,
        name: senderName
      }
    };

    const result = await apiInstance.sendTransacEmail(sendSmtpEmail);
    console.log('✅ Budget alert email sent successfully!');
    console.log('📨 Message ID:', result.messageId);
    return { ok: true, data: result };
  } catch (error) {
    console.error('❌ Error sending budget alert email:', error.message);
    
    // More detailed error information
    if (error.response) {
      console.error('📋 Error response:', error.response.text);
    }
    
    return { ok: false, error: 'Failed to send email: ' + error.message };
  }
};

module.exports = { sendBudgetAlert };