import React from 'react';
import {KeyRound} from 'lucide-react';

export default function OtpForm({otp, setOtp, handleVerifyOtp, isLoading, setStep}){
    return(
        <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    6-Digit Verification Code
                </label>
                <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500"/>
                    <input
                        type="text"
                        maxLength={6}
                        value={otp}
                        // Regex replaces any non-digit character with nothing, forcing numbers only
                        onChange={(e)=> setOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="000000"
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-center tracking-[0.5em] text-lg font-mono focus:outline-none focus:border-[#00FF41] transition-colors"
                        required
                    />
                </div>
            </div>
            <button
                type="submit"
                disabled={isLoading || otp.length !== 6}
                className="w-full bg-[#00FF41] hover:bg-[#00FF41]/90 text-black font-semibold py-2.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isLoading ? "Verifying..." : "Secure Login"}
            </button>

            <button
                type="button"
                onClick={()=> setStep(1)}
                className="w-full text-xs text-zinc-500 hover:text-zinc-300 transition-colors mt-4"
            >
                &larr; Back to email
            </button>
        </form>
    );
}