import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import ActionHub from '../components/home/ActionHub';
import { useAuth } from '../context/AuthContext'; //checks if user session is active
import ProfileModal from '../components/home/ProfileModal';

export default function Home() {
    //useNavigate to change URL path
    const navigate = useNavigate();
    //storing invite links or Room ID
    const [joinInput, setJoinInput] = useState('');
    //read global user object & loading flag from AuthContext
    const { user, loading } = useAuth();
    //controls whether Developer Profile Modal is visible
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    //Avatar & Name Generator
    // Fallback display name & avatar if the user hasn't customized theirs yet
    const displayName = user?.username || user?.email?.split('@')[0] || 'Developer';
    const displayAvatar =
        user?.avatarUrl ||
        `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(user?.email || 'default')}`;

    //Room Generator ----------->
    const handleCreateRoom = () => {
        //crypto.randomUUID() asks broswer fro 36 character string
        //slice -> to make it 8 to use as joining code
        const newRoomId = crypto.randomUUID().slice(0, 8);
        //push user to workspace room with the newRoomId
        navigate(`/workspace/${newRoomId}`);
    };

    //Smart Room Join Parser Function -------->
    const handleJoinRoom = (e) => {
        //1. stop HTML form from default page refresh
        e.preventDefault();
        //2. remove accidental spaces on the code
        const trimmed = joinInput.trim();
        //3. Guard Clause : if input box empty, stop here
        if (!trimmed) return;
        //4. SMART CHECK : did useer paste full URL or raw ROOM ID
        const cleanRoomId = trimmed.includes('/')
            //if its URL, remove empty strings & grab last piece (ID) (pops it out)
            ? trimmed.split('/').filter(Boolean).pop()
            //otherwise, use it directly (typed the newRoomId directly)
            : trimmed;
        //5. Route the user to target room
        navigate(`/workspace/${cleanRoomId}`);
    };

    return (

        // Full-height dark layout stacking Navbar on top and main content below
        <div className="min-h-screen bg-[#0A0A0A] text-zinc-200 flex flex-col font-sans">

            {/* Top Header: Reuses Navbar and injects a Sign In button into its {children} slot + Conditional -> if logged in shows Profile Modal, else SIGN IN button */}
            <Navbar>
                {!loading && (
                    user ? (
                        <button
                            onClick={() => setIsProfileOpen(true)}
                            className="flex items-center gap-2 px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 border border-[#00FF41]/30 rounded-full transition cursor-pointer"
                        >
                            <img
                                src={displayAvatar}
                                alt={displayName}
                                className="w-6 h-6 rounded-full bg-black"
                            />
                            <span className="text-xs font-medium text-zinc-200 pr-1">
                                {displayName}
                            </span>
                        </button>
                    ) : (
                        <button
                            onClick={() => navigate('/login')}
                            className="px-3 py-1.5 text-xs font-medium bg-zinc-900 hover:bg-zinc-800 text-[#00FF41] border border-[#00FF41]/30 rounded-md transition cursor-pointer"
                        >
                            Sign In
                        </button>
                    )
                )}
            </Navbar>

            {/* Center Stage: Centers ActionHub vertically and horizontally in the remaining screen space */}
            <main className="flex-1 flex items-center justify-center p-4">
                <ActionHub
                    handleCreateRoom={handleCreateRoom}
                    handleJoinRoom={handleJoinRoom}
                    joinInput={joinInput}
                    setJoinInput={setJoinInput}
                />
            </main>

            {/* Profile Customization Modal */}
            <ProfileModal
                isOpen={isProfileOpen}
                onClose={() => setIsProfileOpen(false)}
            />

        </div>
    );
}