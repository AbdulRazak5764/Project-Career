"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { io } from "socket.io-client";
import { toast } from "sonner";

interface Message {
  sender_id: string;
  receiver_id: string;
  content: string;
  createdAt?: string;
}

interface ChatWindowProps {
  currentUser: any;
  otherUser: any;
  onClose?: () => void;
}

const socket = io("http://localhost:5000");

export default function ChatWindow({ currentUser, otherUser, onClose }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentUser && otherUser) {
      socket.emit("join_chat", currentUser.id || currentUser._id);
      fetchChatHistory();
    }

    const messageHandler = (msg: Message) => {
      if (msg.sender_id === (otherUser.id || otherUser._id)) {
        setMessages((prev) => [...prev, msg]);
      }
    };

    socket.on("receive_message", messageHandler);

    return () => {
      socket.off("receive_message", messageHandler);
    };
  }, [currentUser, otherUser]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchChatHistory = async () => {
    try {
      const token = localStorage.getItem("token");
      const otherId = otherUser._id || otherUser.id;
      
      if (!otherId) {
        console.error("Missing otherUser ID", otherUser);
        return;
      }

      const res = await fetch(`http://localhost:5000/api/chats/${otherId}`, {
        headers: { "Authorization": `Bearer ${token}` }
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: "Failed to load chat" }));
        console.error("Chat history error:", err);
        return;
      }

      const data = await res.json();
      if (data.success) {
        setMessages(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch history", error);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const myId = currentUser._id || currentUser.id;
    const theirId = otherUser._id || otherUser.id;

    if (!myId || !theirId) {
      toast.error("User identification failed. Please re-login.");
      return;
    }

    const msgData: Message = {
      sender_id: myId,
      receiver_id: theirId,
      content: newMessage,
    };

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/chats/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(msgData)
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: "Server error" }));
        toast.error(err.message || "Message failed to send");
        return;
      }

      const data = await res.json();
      if (data.success) {
        socket.emit("send_message", msgData);
        setMessages((prev) => [...prev, data.data]);
        setNewMessage("");
      }
    } catch (error) {
      console.error("Error sending message", error);
      toast.error("Network error. Chat disconnected.");
    }
  };

  return (
    <div className="flex flex-col h-[500px] w-full max-w-md bg-background border rounded-2xl shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b bg-primary/5 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-teal-500 flex items-center justify-center text-white font-bold shadow-md">
            {otherUser.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-bold text-sm">{otherUser.name}</h3>
            <p className="text-[10px] text-green-500 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Online
            </p>
          </div>
        </div>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => {
            const isMe = msg.sender_id === (currentUser.id || currentUser._id);
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9, x: isMe ? 10 : -10 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                className={`flex ${isMe ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-2xl text-sm shadow-sm ${
                    isMe
                      ? "bg-primary text-primary-foreground rounded-br-none"
                      : "bg-muted text-foreground rounded-bl-none"
                  }`}
                >
                  {msg.content}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} className="p-4 border-t bg-background flex gap-2">
        <input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-muted rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
        />
        <Button 
          type="submit" 
          size="icon" 
          className="rounded-full shadow-lg bg-gradient-to-tr from-purple-600 to-teal-500 hover:scale-110 active:scale-95 transition-transform"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
