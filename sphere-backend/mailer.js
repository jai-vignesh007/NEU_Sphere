// mailer.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'Gmail',
  auth: {
    user: process.env.EMAIL_USER, // your email address (set in .env)
    pass: process.env.EMAIL_PASS  // your email password or app password (set in .env)
  }
});

async function sendRegistrationEmail(studentEmail, studentName, eventName) {
  const mailOptions = {
    from: `"University Events" <${process.env.EMAIL_USER}>`,
    to: studentEmail,
    subject: `Registration Confirmation for ${eventName}`,
    text: `Hello ${studentName},\n\nThank you for registering for ${eventName}.\n\nBest regards,\nUniversity Events Team`,
    html: `<p>Hello ${studentName},</p>
           <p>Thank you for registering for <strong>${eventName}</strong>.</p>
           <p>Best regards,<br>University Events Team</p>`
  };

  try {
    let info = await transporter.sendMail(mailOptions);
    console.log("Email sent: " + info.response);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
}


async function sendWarningEmail(userEmail, userName, warningMessage) {
  const mailOptions = {
    from: `"Admin Team" <${process.env.EMAIL_USER}>`,
    to: userEmail,
    subject: `Warning Notification`,
    text: `Hello ${userName},\n\n${warningMessage}\n\nRegards,\nAdmin Team`,
    html: `<p>Hello ${userName},</p>
           <p>${warningMessage}</p>
           <p>Regards,<br>Admin Team</p>`
  };

  try {
    let info = await transporter.sendMail(mailOptions);
    console.log("Warning email sent: " + info.response);
    return info;
  } catch (error) {
    console.error("Error sending warning email:", error);
    throw error;
  }
}

module.exports = { transporter, sendRegistrationEmail ,sendWarningEmail  };
