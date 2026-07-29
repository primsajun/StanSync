"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import ChatList, { Chat } from "@/components/ChatList";
import MessageScreen from "@/components/MessageScreen";
import Auth from "@/components/Auth";
import { Lock, LogOut } from "lucide-react";
import { User } from "@supabase/supabase-js";

export default function Home() {
  const [sessionUser, setSessionUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  // We'll store our real chats dynamically here
  const [dynamicChats, setDynamicChats] = useState<Chat[]>([]);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSessionUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (sessionUser) {
      // Fetch dynamic chats from the `profiles` table (excluding ourselves)
      const fetchProfiles = async () => {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .neq('id', sessionUser.id);
          
        if (data && !error) {
          const chats: Chat[] = data.map(profile => ({
            id: profile.id,
            name: profile.name || profile.email,
            avatar: profile.avatar_url,
            lastMessage: "Tap to chat",
            time: "",
            unread: 0
          }));
          setDynamicChats(chats);
        }
      };
      
      fetchProfiles();
      
      // We could also subscribe to profiles for new users, but keeping it simple for now.
    }
  }, [sessionUser]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-black items-center justify-center text-zinc-500">
        <div className="animate-pulse flex flex-col items-center">
          <Lock size={32} className="mb-4" />
          <p>Decrypting secure channel...</p>
        </div>
      </div>
    );
  }

  if (!sessionUser) {
    return <Auth />;
  }

  const activeChat = dynamicChats.find((c) => c.id === activeChatId);

  return (
    <main className="flex h-screen bg-black overflow-hidden font-sans">
      {/* Sidebar - Chat List */}
      <div 
        className={`w-full md:w-96 flex-shrink-0 border-r border-zinc-800 transition-transform flex flex-col ${
          activeChatId ? "hidden md:flex" : "flex"
        }`}
      >
        <div className="flex-1 overflow-hidden">
          <ChatList 
            chats={dynamicChats} 
            activeChatId={activeChatId}
            onSelectChat={setActiveChatId} 
          />
        </div>
        {/* User profile / Logout at the bottom */}
        <div className="p-4 bg-zinc-900 border-t border-zinc-800 flex justify-between items-center">
          <div className="flex flex-col">
            <span className="text-xs text-zinc-500">Logged in as</span>
            <span className="text-sm text-zinc-300 font-medium truncate max-w-[200px]">
              {sessionUser.email}
            </span>
          </div>
          <button 
            onClick={handleSignOut}
            className="p-2 text-zinc-500 hover:text-red-400 transition-colors bg-zinc-800 hover:bg-red-400/10 rounded-lg"
            title="Sign Out"
          >
            <LogOut size={18} />
          </button>
        </div>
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
            myUserId={sessionUser.id}
            onBack={() => setActiveChatId(null)} 
          />
        ) : (
          <div className="flex-1 h-full bg-zinc-950 flex flex-col items-center justify-center text-center p-8 relative">
            {/* Background pattern */}
            <div 
              className="absolute inset-0 opacity-[0.03] pointer-events-none"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
              }}
            />
            <div className="w-24 h-24 bg-zinc-900 rounded-full flex items-center justify-center mb-6 shadow-inner border border-zinc-800 z-10">
              <Lock size={40} className="text-zinc-600" />
            </div>
            <h2 className="text-2xl font-light text-zinc-300 mb-3 tracking-tight z-10">Secure One-View Chat</h2>
            <p className="text-zinc-500 max-w-md z-10">
              Select a conversation from the sidebar to start messaging. Your messages are protected and screenshot resistant.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
