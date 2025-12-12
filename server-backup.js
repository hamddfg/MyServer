// server.js - COMPLETE CORRECTED VERSION
require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = 3000;

// Middleware setup
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));

// Email configuration
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'test@gmail.com',
        pass: process.env.EMAIL_PASS || 'test123'
    }
});

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/index.html'));
});

// Contact Form API Endpoint
app.post('/send-message', async (req, res) => {
    try {
        const { name, email, message } = req.body;

        // Validate input
        if (!name || !email || !message) {
            return res.status(400).json({ 
                success: false, 
                error: 'All fields are required' 
            });
        }

        // Email options
        const mailOptions = {
            from: `"Health Website" <${process.env.EMAIL_USER || 'test@gmail.com'}>`,
            to: process.env.YOUR_PERSONAL_EMAIL || 'test@gmail.com',
            subject: `New Contact Message from ${name}`,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
                    <h2 style="color: #4CAF50;">New Contact Form Submission</h2>
                    <hr>
                    <p><strong>Name:</strong> ${name}</p>
                    <p><strong>Email:</strong> ${email}</p>
                    <p><strong>Message:</strong></p>
                    <p style="background: #f9f9f9; padding: 10px; border-left: 4px solid #4CAF50;">
                        ${message.replace(/\n/g, '<br>')}
                    </p>
                    <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
                </div>
            `
        };

        // Send email
        await transporter.sendMail(mailOptions);
        
        console.log(`Message sent from: ${name} (${email})`);
        
        res.status(200).json({ 
            success: true, 
            message: 'Message sent successfully!' 
        });
        
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Failed to send message. Please try again later.' 
        });
    }
});

// For testing without email
app.post('/test-contact', (req, res) => {
    const { name, email, message } = req.body;
    console.log('Test Message Received:');
    console.log('Name:', name);
    console.log('Email:', email);
    console.log('Message:', message);
    
    res.json({ 
        success: true, 
        message: 'Test message received (no email sent)' 
    });
});

// Start server
app.listen(port, () => {
    console.log(`✅ Server running at http://localhost:${port}`);
});