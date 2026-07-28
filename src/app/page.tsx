"use client";

import React, { useState } from "react";
import ChatList, { Chat } from "@/components/ChatList";
import MessageScreen from "@/components/MessageScreen";
import { Lock } from "lucide-react";

// Mock data
const mockChats: Chat[] = [
  {
    id: "c1",
    name: "Alex Johnson",
    avatar: "https://i.pravatar.cc/150?u=alex",
    lastMessage: "SECRET_KEY: xyz-987-abc",
    time: "10:35 AM",
    unread: 1,
  },
  {
    id: "c2",
    name: "Design Team",
    avatar: "https://i.pravatar.cc/150?u=design",
    lastMessage: "The new UI looks great!",
    time: "Yesterday",
    unread: 0,
  },
  {
    id: "c3",
    name: "Sarah Smith",
    avatar: "https://i.pravatar.cc/150?u=sarah",
    lastMessage: "Can we meet at 5?",
    time: "Yesterday",
    unread: 0,
  },
  {
    id: "c4",
    name: "Engineering Sync",
    avatar: "https://i.pravatar.cc/150?u=eng",
    lastMessage: "Deployment successful.",
    time: "Monday",
    unread: 0,
  }
];

export default function Home() {
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  const activeChat = mockChats.find((c) => c.id === activeChatId);

  return (
    <main className="flex h-screen bg-black overflow-hidden font-sans">
      {/* 
        Responsive layout: 
        Mobile: Show list if no chat selected, otherwise show chat.
        Desktop: Show list on left (w-96), chat on right.
      */}
      
      {/* Sidebar - Chat List */}
      <div 
        className={`w-full md:w-96 flex-shrink-0 border-r border-zinc-800 transition-transform ${
          activeChatId ? "hidden md:block" : "block"
        }`}
      >
        <ChatList 
          chats={mockChats} 
          activeChatId={activeChatId}
          onSelectChat={setActiveChatId} 
        />
      </div>

      {/* Main Area - Message Screen */}
      <div 
        className={`flex-1 h-full transition-transform ${
          !activeChatId ? "hidden md:flex" : "block"
        }`}
      >
        {activeChat ? (
          <MessageScreen 
            chat={activeChat} 
            onBack={() => setActiveChatId(null)} 
          />
        ) : (
          <div className="flex-1 h-full bg-zinc-950 flex flex-col items-center justify-center text-center p-8">
            <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mb-6 shadow-inner border border-zinc-800">
              <Lock size={40} className="text-zinc-600" />
            </div>
            <h2 className="text-2xl font-light text-zinc-300 mb-3 tracking-tight">Secure One-View Chat</h2>
            <p className="text-zinc-500 max-w-md">
              Select a conversation to start messaging. E2E encrypted and screenshot protected.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
