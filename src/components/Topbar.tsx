import React, { useState, useEffect } from "react";
import { Bell, Flame, Trash2, Sparkles } from "lucide-react";
import { Nudge } from "../types";

interface TopbarProps {
  nudges: Nudge[];
  onMarkRead: (nudgeId: string) => void;
  onDeleteNudge: (nudgeId: string) => void;
  onClearAll: () => void;
  user: any;
  isSandbox?: boolean;
  onUpdateProfile?: (displayName: string, photoURL?: string) => Promise<void>;
  onLogout?: () => Promise<void>;
}

const AVATAR_OPTIONS = ["🕶️", "⚡", "🔥", "🛡️", "🧠", "👽", "💻", "👑", "☄️", "🚀", "🦄", "🎯"];

export function Topbar({ nudges, onMarkRead, onDeleteNudge, onClearAll, user, isSandbox, onUpdateProfile, onLogout }: TopbarProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("🕶️");
  const [savedMessage, setSavedMessage] = useState("");

  const unreadCount = nudges.filter((n) => !n.read).length;

  useEffect(() => {
    if (showProfileModal && user) {
      setEditName(user.displayName || (isSandbox ? "Sandbox Guest" : "Anonymous Agent"));
      setSelectedAvatar(user.photoURL && !user.photoURL.startsWith("http") ? user.photoURL : "🕶️");
    }
  }, [showProfileModal, user, isSandbox]);

  useEffect(() => {
    if (!showDropdown) return;
    const handleClickOutside = (e: MouseEvent) => {
      const btn = document.getElementById("tb-notif-btn");
      if (btn && !btn.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showDropdown]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateProfile) {
      try {
        await onUpdateProfile(editName, selectedAvatar);
        setSavedMessage("PROFILE_UPDATED_SYNC_OK");
        setTimeout(() => {
          setSavedMessage("");
          setShowProfileModal(false);
        }, 1200);
      } catch (err) {
        console.error(err);
        setSavedMessage("ERROR_SYNC_PROFILE");
      }
    }
  };

  const getInitials = () => {
    if (user?.photoURL && !user.photoURL.startsWith("http")) {
      return user.photoURL;
    }
    if (user?.displayName) {
      const parts = user.displayName.trim().split(/\s+/);
      if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      return user.displayName.substring(0, 2).toUpperCase();
    }
    return user?.email ? user.email.substring(0, 2).toUpperCase() : "RL";
  };

  return (
    <header className="topbar brutalist-border-sm">
      {/* Bordered logo lockup */}
      <div className="topbar-logo select-none">
        <span className="tl1 flex items-center gap-1.5 uppercase font-[950] tracking-tighter">
          <Flame size={16} className="text-red-500 fill-red-500 animate-pulse" />
          REDLINE AI
        </span>
        <span className="tl2 uppercase font-[900] tracking-widest text-[9px]">LAST-MINUTE SAVER</span>
      </div>

      <div className="topbar-right">
        {/* Agent active indicator from theme */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#c8f000] text-black text-xs font-[900] border-2 border-black select-none uppercase tracking-wide">
          ⚡ AGENT ACTIVE
        </div>

        {/* Nudge Notification Dropdown */}
        <div className="relative">
          <button 
            id="tb-notif-btn"
            onClick={() => setShowDropdown(!showDropdown)} 
            className="tb-notif bg-white font-extrabold focus:outline-none relative"
            title="Nudges and risk alerts"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="notif-dot animate-bounce" />
            )}
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-3 w-80 bg-white brutalist-border brutalist-shadow z-[500]">
              <div className="bg-black text-white p-3 flex justify-between items-center brutalist-border-sm">
                <span className="font-extrabold tracking-wider uppercase text-sm">CRUNCH_NUDGES ({unreadCount})</span>
                {nudges.length > 0 && (
                  <button 
                    onClick={() => {
                      onClearAll();
                      setShowDropdown(false);
                    }}
                    className="text-xs font-black uppercase text-red-500 hover:text-white flex items-center gap-1 transition-colors"
                  >
                    <Trash2 size={12} />
                    WIPE
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto split-y divide-y-2 divide-black">
                {nudges.length === 0 ? (
                  <div className="p-4 text-center text-xs text-gray-500 font-bold">
                    No active crises detected. You are safe. For now.
                  </div>
                ) : (
                  nudges.map((nudge) => (
                    <div 
                      key={nudge.id} 
                      className={`p-3 transition-colors ${
                        nudge.read ? "bg-white" : "bg-red-50"
                      } cursor-pointer hover:bg-light-gray relative`}
                      onClick={() => onMarkRead(nudge.id)}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 border border-black ${
                          nudge.severity === "critical" 
                            ? "bg-red text-white" 
                            : nudge.severity === "warning" 
                            ? "bg-lime text-black" 
                            : "bg-white text-black"
                        }`}>
                          {nudge.severity}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-mono text-gray-500">
                            {new Date(nudge.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteNudge(nudge.id);
                            }}
                            className="p-1 border border-black bg-white hover:bg-red hover:text-white text-black transition-colors"
                            title="Wipe this notification"
                          >
                            <Trash2 size={10} className="stroke-[3]" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs font-extrabold text-black leading-tight pr-1">
                        {nudge.message}
                      </p>
                      <span className="text-[10px] font-mono text-gray-400 mt-1 block">
                        Target: {nudge.taskTitle}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Info Lockup */}
        <button 
          onClick={() => setShowProfileModal(true)}
          className={`tb-user bg-white font-extrabold flex items-center gap-2 cursor-pointer hover:bg-stone-50 active:translate-x-0.5 active:translate-y-0.5 transition-all text-left focus:outline-none ${isSandbox ? "border-r border-black pr-2" : ""}`}
        >
          <div className={`tb-user-avatar border border-black font-black flex items-center justify-center overflow-hidden ${isSandbox ? "text-red bg-red-50 text-base" : "text-lime bg-lime bg-opacity-5 text-sm"}`}>
            {user?.photoURL && user.photoURL.startsWith("http") ? (
              <img 
                src={user.photoURL} 
                alt="Profile" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="leading-none">{getInitials()}</span>
            )}
          </div>
          <div className="tb-user-info select-none hidden md:block text-left">
            <p className="tb-user-name uppercase text-black text-xs leading-none tracking-tight truncate max-w-[140px]">
              {isSandbox 
                ? (user?.displayName || "SANDBOX_GUEST") 
                : (user?.displayName || user?.email || "ANONYMOUS_USER")}
            </p>
            <p className={`tb-user-role uppercase font-mono text-[8px] mt-1 ${isSandbox ? "text-red font-black" : "text-gray-500"}`}>
              {isSandbox ? "OFFLINE_SANDBOX_ACTIVE" : "SATELLITE_LINK_ACTIVE (EDIT)"}
            </p>
          </div>
        </button>
      </div>

      {/* Edit Profile Neo-Brutalist Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
          <div 
            className="bg-white border-4 border-black p-6 w-full max-w-sm brutalist-shadow text-left space-y-4 font-mono text-black relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b-4 border-black pb-2 mb-2 bg-[#ff5e5e] text-white p-2">
              <span className="font-[900] tracking-wider uppercase text-sm">AGENT_PROFILE_SETTINGS</span>
              <button 
                onClick={() => setShowProfileModal(false)}
                className="bg-white text-black border-2 border-black font-extrabold px-1 text-xs hover:bg-stone-100 select-none active:translate-y-0.5"
              >
                [X]
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-[900] uppercase tracking-wide text-black mb-1">
                  CLIENT_DISPLAY_NAME
                </label>
                <input 
                  type="text" 
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Agent Nickname"
                  className="w-full text-sm font-extrabold p-2 border-2 border-black focus:outline-none bg-lime bg-opacity-5 focus:bg-white text-black"
                />
              </div>

              <div>
                <label className="block text-xs font-[900] uppercase tracking-wide text-black mb-1">
                  EMAIL_ADDRESS (READ-ONLY)
                </label>
                <input 
                  type="text" 
                  disabled
                  value={user?.email || "sandbox-guest@redline.ai"}
                  className="w-full text-xs font-mono p-2 border-2 border-dashed border-gray-400 text-gray-500 bg-gray-100 focus:outline-none cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-[900] uppercase tracking-wide mb-1">
                  SELECT_CYBER_AVATAR_TOKEN
                </label>
                <div className="grid grid-cols-6 gap-1.5 pt-1">
                  {AVATAR_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setSelectedAvatar(emoji)}
                      className={`text-lg p-1.5 border-2 border-black transition-all ${
                        selectedAvatar === emoji 
                          ? "bg-[#c8f000] scale-110" 
                          : "bg-stone-50 hover:bg-stone-150"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {savedMessage && (
                <div className="p-2 border-2 border-dashed border-black bg-[#c8f000] text-black text-xs font-[900] uppercase tracking-wide text-center">
                  {savedMessage}
                </div>
              )}

              <div className="flex gap-2 pt-2 border-t-2 border-black">
                <button 
                  type="submit"
                  className="flex-1 bg-[#c8f000] text-black border-2 border-black py-2 text-xs font-[900] uppercase tracking-wider brutalist-shadow-xs hover:scale-102 active:translate-y-0.5"
                >
                  SAVE_CREDENTIALS
                </button>
                {onLogout && (
                  <button 
                    type="button"
                    onClick={() => {
                      onLogout();
                      setShowProfileModal(false);
                    }}
                    className="px-4 bg-red text-white border-2 border-black py-2 text-xs font-[900] uppercase tracking-wider brutalist-shadow-xs hover:scale-102 active:translate-y-0.5"
                  >
                    SIGN_OUT
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
