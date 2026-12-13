import { describe, it, expect } from 'vitest';

//OTP generator logic from my auth system
function generateOTP(){
    return Math.floor(100000 + Math.random() * 900000).toString();
}

describe('OTP Generator Logic', ()=> {
    it('generates a string of exactly 6 characters', ()=>{
        const otp = generateOTP();
        expect(otp).toHaveLength(6);
    });

    it('generates a valid numeric value between 100000 and 999999', ()=>{
        const otp = generateOTP();
        const num = Number(otp);
        expect(num).toBeGreaterThanOrEqual(100000);
        expect(num).toBeLessThanOrEqual(999999);
    });

    it('generates randomized values across multiple calls', () => {
    const otp1 = generateOTP();
    const otp2 = generateOTP();
    // Two sequential OTPs should almost never be identical
    expect(otp1).not.toBe(otp2);
  });
});