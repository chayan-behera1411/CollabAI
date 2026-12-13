import React from 'react';

export default function PresenceAvatars({ activeUsers = [] }) {
  if (!activeUsers || activeUsers.length === 0) return null;

  return (
    <div className="flex -space-x-2">
      {activeUsers.map((user) => (
        <div 
          key={user.socketId} 
          title={user.username}
          className="relative w-7 h-7 rounded-full bg-zinc-900 border-2 border-[#00FF41]/70 overflow-hidden flex items-center justify-center text-[#00FF41] text-xs font-bold shadow-sm cursor-help hover:z-20 hover:scale-110 transition-transform"
        >
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.username}
              className="w-full h-full object-cover"
            />
          ):(
            <span>{user.username?.charAt(0).toUpperCase() || "?"}</span>
          )}
        </div>
      ))}
    </div>
  );
}