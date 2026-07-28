import React from "react";
import { Search } from "lucide-react";

export interface Chat {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
}

interface ChatListProps {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
}

export default function ChatList({
  chats,
  activeChatId,
  onSelectChat,
}: ChatListProps) {
  return (
    <div className="flex flex-col h-full bg-zinc-900 border-r border-zinc-800 text-zinc-100">
      {/* Header */}
      <div className="px-5 py-4 border-b border-zinc-800 flex justify-between items-center sticky top-0 bg-zinc-900/80 backdrop-blur-md z-10">
        <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg">
          <span className="font-medium">ME</span>
        </div>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search or start new chat"
            className="w-full bg-zinc-800 text-sm rounded-full py-2.5 pl-10 pr-4 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-zinc-100 placeholder:text-zinc-500"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {chats.map((chat) => (
          <button
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={`w-full flex items-center px-5 py-3.5 transition-colors duration-200 ${
              activeChatId === chat.id
                ? "bg-zinc-800/80"
                : "hover:bg-zinc-800/40"
            }`}
          >
            <img
              src={chat.avatar}
              alt={chat.name}
              className="w-12 h-12 rounded-full object-cover shadow-sm"
            />
            <div className="ml-4 flex-1 text-left border-b border-zinc-800/50 pb-3">
              <div className="flex justify-between items-center mb-1">
                <span className="font-semibold text-[15px]">{chat.name}</span>
                <span
                  className={`text-xs ${
                    chat.unread > 0 ? "text-indigo-400 font-medium" : "text-zinc-500"
                  }`}
                >
                  {chat.time}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-zinc-400 truncate pr-2">
                  {chat.lastMessage}
                </span>
                {chat.unread > 0 && (
                  <span className="bg-indigo-500 text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full shadow-md shadow-indigo-500/20">
                    {chat.unread}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
