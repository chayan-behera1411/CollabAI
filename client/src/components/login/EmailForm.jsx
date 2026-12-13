import React from "react";
import {Mail, ArrowRight} from 'lucide-react';

export default function EmailForm({email, setEmail, handleRequestOtp, isLoading}){
    return(
        <form onSubmit={handleRequestOtp} className="space-y-4">
            <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    Email Address
                </label>
                <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500"/>
                    <input
                        type="email"
                        value={email}
                        onChange={(e)=> setEmail(e.target.value)}
                        placeholder="yourname@example.com"
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-[#00FF41] transition-colors"
                        required
                    />
                </div>
            </div>
            <button
                type="submit"
                disabled={isLoading || !email}
                className="w-full bg-[#00FF41] hover:bg-[#00FF41]/90 text-black font-semibold py-2.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isLoading ? "Sending Code..." : "Continue with Email"}
                {!isLoading && <ArrowRight className="w-4 h-4"/>}
            </button>
        </form>
    );
}