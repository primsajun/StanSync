import React, { useState, useRef, useEffect } from "react";
import { ArrowLeft, MoreVertical, Phone, Video, Paperclip, Mic, Send, Eye } from "lucide-react";
import MessageBubble, { Message } from "./MessageBubble";
import { Chat } from "./ChatList";
import { supabase } from "@/lib/supabase";

interface MessageScreenProps {
  chat: Chat;
  myUserId: string;
  onBack: () => void;
}

export default function MessageScreen({ chat, myUserId, onBack }: MessageScreenProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isOneViewMode, setIsOneViewMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null); 

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // 1. Fetch initial messages
    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${myUserId},receiver_id.eq.${chat.id}),and(sender_id.eq.${chat.id},receiver_id.eq.${myUserId})`)
        .order('created_at', { ascending: true });

      if (data) {
        setMessages(data.map(d => ({
          id: d.id,
          senderId: d.sender_id,
          text: d.text,
          time: d.time,
          isOneView: d.is_one_view,
          viewed: d.viewed
        })));
      }
    };

    fetchMessages();

    // 2. Subscribe to realtime inserts and deletes
    const channel = supabase.channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          const newMsg = payload.new;
          // Filter if belongs to this chat
          if ((newMsg.sender_id === myUserId && newMsg.receiver_id === chat.id) || 
              (newMsg.sender_id === chat.id && newMsg.receiver_id === myUserId)) {
            setMessages(prev => [...prev, {
              id: newMsg.id,
              senderId: newMsg.sender_id,
              text: newMsg.text,
              time: newMsg.time,
              isOneView: newMsg.is_one_view,
              viewed: newMsg.viewed
            }]);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          // Message was hard-deleted (likely a view-once message that was read)
          setMessages(prev => prev.map(m => m.id === payload.old.id ? { ...m, viewed: true } : m));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [chat.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg = {
      sender_id: myUserId,
      receiver_id: chat.id,
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      is_one_view: isOneViewMode,
      viewed: false
    };

    setInputText("");
    setIsOneViewMode(false);

    // Save to Supabase (Realtime will broadcast it back to us and the receiver)
    await supabase.from('messages').insert([newMsg]);
  };

  const handleDestroyMessage = async (messageId: string) => {
    // Call the RPC function to securely delete the view-once message
    await supabase.rpc('view_and_destroy_message', { message_id: messageId });
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-100 relative">
      {/* Background pattern */}
      <div 
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}
      />

      {/* Header */}
      <div className="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex justify-between items-center z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="md:hidden p-1 -ml-1 text-zinc-400 hover:text-white transition-colors">
            <ArrowLeft size={24} />
          </button>
          <img src={chat.avatar} alt={chat.name} className="w-10 h-10 rounded-full object-cover shadow-sm" />
          <div className="flex flex-col">
            <span className="font-semibold text-[15px]">{chat.name}</span>
            <span className="text-xs text-emerald-400 font-medium">Online</span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-zinc-400">
          <button className="hover:text-indigo-400 transition-colors"><Video size={20} /></button>
          <button className="hover:text-indigo-400 transition-colors"><Phone size={20} /></button>
          <button className="hover:text-zinc-200 transition-colors"><MoreVertical size={20} /></button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 z-10 scroll-smooth">
        <div className="flex flex-col">
          {/* Date separator */}
          <div className="flex justify-center mb-6 mt-2">
            <span className="bg-zinc-800/80 backdrop-blur-sm text-zinc-300 text-xs px-3 py-1 rounded-full shadow-sm">
              Today
            </span>
          </div>
          
          {messages.map((msg) => (
            <MessageBubble 
              key={msg.id} 
              message={msg} 
              isMe={msg.senderId === myUserId}
              onDestroy={handleDestroyMessage} 
            />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="px-4 py-3 bg-zinc-900 border-t border-zinc-800 z-10">
        <form onSubmit={handleSend} className="flex items-end gap-2">
          <button type="button" className="p-2.5 text-zinc-400 hover:text-zinc-200 transition-colors shrink-0">
            <Paperclip size={22} />
          </button>
          
          <div className="flex-1 relative bg-zinc-800 rounded-2xl flex items-center shadow-inner border border-zinc-700/50 focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Message"
              className="w-full bg-transparent text-zinc-100 py-3 pl-4 pr-12 outline-none text-[15px] placeholder:text-zinc-500"
            />
            
            {/* One-view toggle button */}
            <button 
              type="button"
              onClick={() => setIsOneViewMode(!isOneViewMode)}
              className={`absolute right-2 p-1.5 rounded-full transition-all duration-300 ${
                isOneViewMode 
                  ? "bg-red-500/20 text-red-400 hover:bg-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.3)]" 
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-700"
              }`}
              title={isOneViewMode ? "One-view message ON" : "Turn on one-view message"}
            >
              <Eye size={18} className={isOneViewMode ? "animate-pulse" : ""} />
            </button>
          </div>

          {inputText.trim() ? (
            <button 
              type="submit" 
              className={`p-3 rounded-full shrink-0 transition-all transform hover:scale-105 active:scale-95 shadow-lg ${
                isOneViewMode 
                  ? "bg-red-600 hover:bg-red-500 text-white shadow-red-600/20" 
                  : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20"
              }`}
            >
              <Send size={20} className="ml-1" />
            </button>
          ) : (
            <button type="button" className="p-3 bg-zinc-800 text-zinc-400 hover:text-zinc-200 rounded-full shrink-0 transition-colors">
              <Mic size={20} />
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
