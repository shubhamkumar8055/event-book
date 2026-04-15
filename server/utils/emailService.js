const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const isProduction = process.env.NODE_ENV === 'production';
const hasEmailConfig = Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

const transporter = hasEmailConfig
    ? nodemailer.createTransport({
        service: 'gmail',
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        },
        logger: true
    })
    : null;

const sendWithFallback = async (mailOptions, logLabel, fallbackDetails) => {
    if (!transporter) {
        console.warn(`[email] Skipping ${logLabel}: EMAIL_USER or EMAIL_PASS is not configured.`);
        if (!isProduction) {
            console.log(`[email] Development fallback for ${logLabel}:`, fallbackDetails);
            return { simulated: true, fallbackDetails };
        }
        throw new Error('Email service is not configured');
    }

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log(`[email] ${logLabel} sent successfully.`);
        return info;
    } catch (error) {
        console.error(`[email] Failed to send ${logLabel}:`, error.message);
        if (!isProduction) {
            console.log(`[email] Development fallback for ${logLabel}:`, fallbackDetails);
            return { simulated: true, fallbackDetails, error: error.message };
        }
        throw error;
    }
};

const sendBookingEmail = async (userEmail, userName, eventTitle) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: userEmail,
        subject: `Booking Confirmed: ${eventTitle}`,
        html: `
            <h2>Hi ${userName}!</h2>
            <p>Your booking for the event <strong>${eventTitle}</strong> is successfully confirmed.</p>
            <p>Thank you for choosing Eventora.</p>
        `
    };

    return sendWithFallback(mailOptions, `booking confirmation to ${userEmail}`, {
        userEmail,
        userName,
        eventTitle
    });
};

const sendOTPEmail = async (userEmail, otp, type) => {
    const title = type === 'account_verification' ? 'Verify your Eventora Account' : 'Eventora Booking Verification';
    const msg = type === 'account_verification'
        ? 'Please use the following OTP to verify your new Eventora account.'
        : 'Please use the following OTP to verify and confirm your event booking.';

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: userEmail,
        subject: title,
        html: `
            <div style="font-family: Arial, sans-serif; text-align: center; padding: 20px;">
                <h2 style="color: #111;">${title}</h2>
                <p style="color: #555; font-size: 16px;">${msg}</p>
                <div style="margin: 20px auto; padding: 15px; font-size: 24px; font-weight: bold; background: #f4f4f4; width: max-content; letter-spacing: 5px;">
                    ${otp}
                </div>
                <p style="color: #999; font-size: 12px;">This code expires in 5 minutes. If you didn't request this, please ignore this email.</p>
            </div>
        `
    };

    return sendWithFallback(mailOptions, `${type} OTP to ${userEmail}`, {
        userEmail,
        otp,
        type
    });
};

module.exports = { sendBookingEmail, sendOTPEmail };
