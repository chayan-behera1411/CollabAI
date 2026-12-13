import React, { useState } from "react";
import { X, Shuffle, LogOut, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

//6 present seeds for DiceBear deterministic SVG avatars
const AVATAR_SEEDS = ['CyberNinja', 'CodeWizard', 'ByteRunner', 'PixelGhost', 'NullPtr', 'RootUser'];

//SVG URL Builder
const getDiceBearUrl = (seed) =>
    `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(seed)}`;

export default function ProfileModal({ isOpen, onClose }) {
    const { user, setUser, checkAuth } = useAuth();

    //initialize username input with saved username, or fallback to email prefix
    const [username, setUsername] = useState(
        user?.username || user?.email?.split('@')[0] || ''
    );

    // Initialize selected avatar with saved avatarUrl, or fallback to email-seeded avatar
    const [selectedAvatar, setSelectedAvatar] = useState(
        user?.avatarUrl || getDiceBearUrl(user?.email || 'default')
    );

    //Hook for auto-syncing modal's inputs after user finished loading
    React.useEffect(() => {
        if (user) {
            setUsername(user.username || user.email?.split('@')[0] || '');
            setSelectedAvatar(user.avatarUrl || getDiceBearUrl(user.email || 'default'));
        }
    }, [user]);

    const [saving, setSaving] = useState(false);

    //dont renderif user is not loaded / modal is closed
    if (!isOpen || !user) return null;

    //generate new random DiceBear avatar on click
    const handleRandomizeAvatar = () => {
        const randomSeed = Math.random().toString(36).substring(2, 10);
        setSelectedAvatar(getDiceBearUrl(randomSeed));
    };

    //send updated username & avatarUrl to Express (update global AuthContext)
    const handleSaveProfile = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const response = await fetch('http://localhost:5000/api/login/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include', // Attach HTTP-only collabai_jwt cookie
                body: JSON.stringify({ username, avatarUrl: selectedAvatar }),
            });
            const data = await response.json();
            if (response.ok && data.success) {
                //Hydrate AuthContext immediately so Navbar updates without page reload
                const updated = data.user || data.updatedUser;
                if(updated) setUser((prev)=>({...prev, ...updated}));
                else await checkAuth();
                onClose();
            }
        } catch (error) {
            console.error('Failed to save profile:', error);
        } finally {
            setSaving(false);
        }
    };

    // Clear HTTP-only cookie on Express and reset global user state to null
    const handleLogout = async () => {
        try {
            await fetch('http://localhost:5000/api/login/logout', {
                method: 'POST',
                credentials: 'include',
            });
            setUser(null);
            onClose();
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        // Dark semi-transparent backdrop covering the screen
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">

            {/* Modal Card */}
            <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-5">

                {/* Header with Title & Close Button */}
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                    <h2 className="text-base font-bold text-white">Developer Profile</h2>
                    <button
                        onClick={onClose}
                        className="p-1 text-zinc-400 hover:text-white rounded-md transition cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Live Avatar Preview + Randomize Button */}
                <div className="flex flex-col items-center gap-3">
                    <img
                        src={selectedAvatar}
                        alt="Avatar Preview"
                        className="w-20 h-20 rounded-full bg-zinc-900 border-2 border-[#00FF41] p-1"
                    />
                    <button
                        type="button"
                        onClick={handleRandomizeAvatar}
                        className="inline-flex items-center gap-1.5 px-3 py-1 text-xs bg-zinc-900 hover:bg-zinc-800 text-[#00FF41] border border-[#00FF41]/30 rounded-full transition cursor-pointer"
                    >
                        <Shuffle className="w-3 h-3" />
                        <span>Randomize Avatar</span>
                    </button>
                </div>

                {/* 6 Quick-Pick Preset Avatars */}
                <div className="grid grid-cols-6 gap-2">
                    {AVATAR_SEEDS.map((seed) => {
                        const url = getDiceBearUrl(seed);
                        const isSelected = selectedAvatar === url;
                        return (
                            <button
                                key={seed}
                                type="button"
                                onClick={() => setSelectedAvatar(url)}
                                className={`p-1 rounded-full border transition cursor-pointer ${isSelected
                                    ? 'border-[#00FF41] bg-[#00FF41]/10 scale-105'
                                    : 'border-zinc-800 bg-zinc-900 hover:border-zinc-600'
                                    }`}
                            >
                                <img src={url} alt={seed} className="w-full h-full rounded-full" />
                            </button>
                        );
                    })}
                </div>

                {/* Username & Email Form */}
                <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs text-zinc-400">Display Name</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter display name..."
                            required
                            className="w-full px-3 py-2 bg-zinc-900 border border-zinc-800 focus:border-[#00FF41]/50 focus:outline-none rounded-lg text-sm text-white"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs text-zinc-500">Account Email</label>
                        <input
                            type="text"
                            value={user.email}
                            disabled
                            className="w-full px-3 py-2 bg-zinc-900/50 border border-zinc-800/60 rounded-lg text-xs text-zinc-500 cursor-not-allowed"
                        />
                    </div>

                    {/* Action Buttons: Logout on Left, Save on Right */}
                    <div className="flex items-center justify-between pt-2">
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10 rounded-lg transition cursor-pointer"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Sign Out</span>
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#00FF41] hover:bg-[#00FF41]/90 text-black font-bold text-xs rounded-lg transition cursor-pointer disabled:opacity-50"
                        >
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
                        </button>
                    </div>
                </form>

            </div>
        </div>
    );
}