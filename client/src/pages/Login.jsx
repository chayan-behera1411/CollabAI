import React, { useState } from 'react';
import { Code2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import EmailForm from '../components/login/EmailForm';
import OtpForm from '../components/login/OtpForm';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    //HOOKS
    const navigate = useNavigate(); //to route/ navigate to different page
    const { checkAuth } = useAuth(); //to inform global AuthContext about cookie caught and user joined
    // ---------------------------------------------------------
    // 1. STATE MANAGEMENT (The Brain)
    // ---------------------------------------------------------
    const [step, setStep] = useState(1); // 1 = Email, 2 = OTP
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // ---------------------------------------------------------
    // 2. EVENT HANDLERS (The Engines)
    // ---------------------------------------------------------
    const handleRequestOtp = async (e) => {
        e.preventDefault();
        if (!email) return;

        setIsLoading(true);
        //FAKE API DELAY: Simulates backend sending an email
        setError('');
        try{
            //1. Tell Express to send the email
            const response = await fetch('http://localhost:5000/api/login/send-otp',{
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({email})
            });

            //2. Read what Express says back
            const data = await response.json();

            //3. If Express says success, move to Step 2. If not, show error
            if(data.success) setStep(2);
            else setError(data.message);
        }catch(error){
            setError('Server error. Is the Express backend running ?');
        }finally{
            setIsLoading(false); // turn of the loading spinner
        }

        // setTimeout(() => {
        //     setIsLoading(false);
        //     setStep(2); //Move bouncer to OTP screen
        // }, 1000);
    };


    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        if (otp.length !== 6) return;

        setIsLoading(true);
        // FAKE API DELAY: Simulates backend verifying token
        setError('');

        try{
            //1. Send both the email and OTP to Express
            const response = await fetch('http://localhost:5000/api/login/verify-otp',{
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                credentials: 'include', //tells browser to catch HTTPOnly Cookie
                body: JSON.stringify({email, otp})
            });

            const data = await response.json();

            //2. Check if Express accepted the code
            if(data.success){
                // alert("JWT Caught! Check your browser cookies.");
                // console.log("Success Data:", data);
                //browser caught the cookie automatically
                //Fetch { userId, email } into AuthContext immediately now that cookie is set
                await checkAuth();
                //route them to app
                navigate('/'); //switches or navigates to ROOT page
            }
            //later, we'll put dashboard redirect here ------------
            else setError(data.message); //will display -> "Invalid verification code"

        }catch(error){
            console.error("THE REAL ERROR IS:", error);
            setError('Server error during verification.');
        }finally{ 
            setIsLoading(false);
        };
        // setTimeout(() => {
        //     setIsLoading(false);
        //     alert("JWT Token Received! Welcome to CollabAI");
        // }, 1000);
    };

    return (
        <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center p-4 font-sans text-zinc-200">
            <div className="w-full max-w-md bg-black border border-zinc-800 rounded-2xl shadow-2xl p-8 relative overflow-hidden">
                {/* Glowing border effect */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#00FF41] to-transparent opacity-50"></div>

                {/* Logo & Header */}
                <div className="flex flex-col items-center mb-8">
                    <div className="w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-center mb-4">
                        <Code2 className="w-8 h-8 text-[#00FF41]" />
                    </div>
                    <h1 className="text-2xl font-bold text-white mb-2">CollabAI</h1>
                    <p className="text-sm text-zinc-500 text-center">
                        {step === 1 ? "Sign in to your workspace" : `We sent a code to ${email}`}
                    </p>
                </div>

                {/* Error Message Display */}
                {error && (
                    <div className="mb-4 p-3 bg-red-900/30 border border-red-500/50 rounded-lg text-red-400 text-sm text-center">
                        {error}
                    </div>
                )}

                {/* --------------------------------------------------------- */}
                {/* 3. CONDITIONAL RENDERING (The "Bouncer")                  */}
                {/* --------------------------------------------------------- */}
                {step === 1 ? (
                    <EmailForm
                        email={email}
                        setEmail={setEmail}
                        handleRequestOtp={handleRequestOtp}
                        isLoading={isLoading}
                    />
                ) : (
                    <OtpForm
                        otp={otp}
                        setOtp={setOtp}
                        handleVerifyOtp={handleVerifyOtp}
                        isLoading={isLoading}
                        setStep={setStep}
                    />
                )}
            </div>
        </div>
    );
}