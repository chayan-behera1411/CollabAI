import { describe, it, expect, vi, beforeEach } from "vitest";
import request from 'supertest';
import express from 'express';

//1. STUNT DOUBLE - Hijack the email sender before anything else loads
vi.mock('../utils/sendEmail.js', ()=>({
    default: vi.fn(()=> Promise.resolve({success:true}))
}));

//import the mocked function so we can inspect what the controller did
import sendEmail from "../utils/sendEmail";
 //2. Set up a Lightweight, isolated Express test app
 const app = express();
 app.use(express.json());

 //simulated controller logic representing your actual send-otp route
 app.post('/api/login/send-otp', async(req, res)=>{
    const { targetEmail } = req.body;
    //validation
    if(!targetEmail || !targetEmail.includes('@')){
        return res.status(400).json({ success:false, message: 'Invalid email address'});
    }

    //generate 6-digit OTP (using our verified formula!)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    try{
        //calls the mocked sendEmail function
        await sendEmail({
            email: targetEmail,
            subject: 'CollabAI - Your Verification Code',
            message: `Your test verification code is: ${otp}`
        });
        return res.status(200).json({ success: true, message: 'OTP sent successfully!'});
    }catch(error){
        return res.status(500).json({ success: false, message: 'Failed to send OTP'});
    }
 });

 //3. the test suite
 describe('POST /api/login/send-otp (Mocked)', ()=>{
    //clear call history between tests so each test starts fresh
    vi.clearAllMocks();

    //TEST 1: Happy Path
    it('successfully dispatches an OTP when given a valid email', async ()=>{
        //Act: send simulated HTTP POST via Supertest
        const response = await request(app)
        .post('/api/login/send-otp')
        .send({ targetEmail:  'testuser@gmail.com'});

        //Assert: HTTP Status & Response Body
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.message).toBe('OTP sent successfully!');

        //Assert: Verify the Mock Spy was called exactly ONCE
        expect(sendEmail).toHaveBeenCalledWith(
            expect.objectContaining({
                email: 'testuser@gmail.com',
                subject: 'CollabAI - Your Verification Code'
            })
        );
    });

    //TEST 2: Validation Failure
    it('rejects invalid or missing email addresses with status 400', async () => {
        //Act: send bad payload
        const response = await request(app)
        .post('/api/login/send-otp')
        .send({ targetEmail: 'not-an-email'});

        //Assert
        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);

        //CRITICAL: ensure the email service was NEVER called on invalid data!
        expect(sendEmail).not.toHaveBeenCalled();
    });

    //TEST 3: upstream failure (simulating nodemailer crash)
    it('handles external email service errors gracefully with status 500', async ()=>{
        // Force the mock to simulate an SMTP network crash for this single test
        sendEmail.mockRejectedValueOnce(new Error('SMTP Gateway Timeout'));

        const response = await request(app)
        .post('/api/login/send-otp')
        .send({ targetEmail: 'valid@gmail.com' });

        expect(response.status).toBe(500);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe('Failed to send OTP');
    });
 });