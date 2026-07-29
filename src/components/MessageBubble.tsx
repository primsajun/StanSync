import React, { useState, useEffect } from "react";
import { Eye, EyeOff, Lock, Clock } from "lucide-react";

export interface Message {
  id: string;
  senderId: string;
  text: string;
  time: string;
  isOneView: boolean;
  viewed?: boolean;
}

interface MessageBubbleProps {
  message: Message;
  isMe: boolean;
  onDestroy?: (id: string) => void;
}

export default function MessageBubble({ message, isMe, onDestroy }: MessageBubbleProps) {
  const [viewState, setViewState] = useState<"locked" | "viewing" | "destroyed">(
    message.isOneView ? (message.viewed ? "destroyed" : "locked") : "viewing"
  );
  const [countdown, setCountdown] = useState(5);

  // If standard message, just show it
  if (!message.isOneView) {
    return (
      <div className={`flex w-full mb-4 ${isMe ? "justify-end" : "justify-start"}`}>
        <div
          className={`px-4 py-2.5 rounded-2xl max-w-[75%] shadow-sm ${
            isMe
              ? "bg-indigo-500 text-white rounded-tr-sm"
              : "bg-zinc-800 text-zinc-100 rounded-tl-sm border border-zinc-700/50"
          }`}
        >
          <p className="text-[15px] leading-relaxed">{message.text}</p>
          <div className={`text-[11px] mt-1 text-right ${isMe ? "text-indigo-200" : "text-zinc-500"}`}>
            {message.time}
          </div>
        </div>
      </div>
    );
  }

  // Effect for counting down and destroying the message
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (viewState === "viewing" && message.isOneView) {
      if (countdown > 0) {
        timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
      } else {
        setViewState("destroyed");
        if (onDestroy && !isMe) {
          onDestroy(message.id);
        }
      }
    }
    return () => clearTimeout(timer);
  }, [viewState, countdown, message.isOneView, isMe, message.id, onDestroy]);

  if (viewState === "destroyed") {
    return (
      <div className={`flex w-full mb-4 ${isMe ? "justify-end" : "justify-start"}`}>
        <div className="px-4 py-2 rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/50 flex items-center gap-2 text-zinc-500 italic text-sm">
          <EyeOff size={16} />
          <span>Message destroyed</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex w-full mb-4 ${isMe ? "justify-end" : "justify-start"}`}>
      <div
        className={`relative overflow-hidden transition-all duration-500 ease-in-out px-4 py-2.5 rounded-2xl max-w-[75%] shadow-lg ${
          isMe
            ? "bg-gradient-to-br from-indigo-600 to-purple-600 text-white rounded-tr-sm"
            : "bg-gradient-to-br from-zinc-700 to-zinc-800 text-zinc-100 rounded-tl-sm border border-zinc-600/50"
        } ${viewState === "viewing" ? "ring-2 ring-red-500/50 animate-pulse" : ""}`}
      >
        {viewState === "locked" ? (
          <button
            onClick={() => !isMe && setViewState("viewing")}
            className="flex items-center gap-3 font-medium tracking-wide w-full text-left"
          >
            <div className={`p-2 rounded-full ${isMe ? "bg-white/20" : "bg-zinc-600/50"}`}>
              <Lock size={18} className={isMe ? "text-white" : "text-zinc-300"} />
            </div>
            <div className="flex flex-col">
              <span className="text-sm">{isMe ? "View once message sent" : "Tap to view message"}</span>
              {!isMe && <span className="text-[11px] opacity-70">Disappears after viewing</span>}
            </div>
          </button>
        ) : (
          <div className="animate-in fade-in zoom-in duration-300">
            <div className="flex justify-between items-start gap-4 mb-1 border-b border-white/20 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-red-200 flex items-center gap-1">
                <Eye size={14} className="text-red-400" /> Secure View
              </span>
              <span className="text-xs font-mono bg-black/30 px-2 py-0.5 rounded-full flex items-center gap-1 text-red-300">
                <Clock size={12} /> 00:0{countdown}
              </span>
            </div>
            <p className="text-[15px] leading-relaxed pt-1">{message.text}</p>
          </div>
        )}
        
        {viewState === "locked" && (
          <div className={`text-[11px] mt-2 text-right ${isMe ? "text-indigo-200" : "text-zinc-500"}`}>
            {message.time}
          </div>
        )}
      </div>
    </div>
  );
}
