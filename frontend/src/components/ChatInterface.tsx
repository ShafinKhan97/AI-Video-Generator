"use client";

import { useState, useEffect, useRef } from "react";
import { Send, Sparkles, History, Download, Trash2, Loader2, Maximize2 } from "lucide-react";
import Link from "next/link";
import { v4 as uuidv4 } from "uuid";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  videoUrl?: string;
  status?: "pending" | "generating" | "completed" | "failed";
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [userId, setUserId] = useState<string>("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let id = localStorage.getItem("ai_video_user_id");
    if (!id) {
      id = uuidv4();
      localStorage.setItem("ai_video_user_id", id);
    }
    setUserId(id);
    
    const fetchHistory = async () => {
      try {
        const response = await axios.get(`http://localhost:3001/api/video/history/${id}`);
        const history = response.data.map((video: any) => ({
          id: video._id,
          role: "assistant",
          content: `Generated: ${video.prompt}`,
          videoUrl: video.videoUrl,
          status: video.status,
        }));
        
        setMessages([
          {
            id: "welcome",
            role: "assistant",
            content: "Welcome to Vision AI Studio. I am ready to render your imagination. What shall we create today?",
          },
          ...history.reverse()
        ]);
      } catch (error) {
        setMessages([{
          id: "welcome",
          role: "assistant",
          content: "Welcome to Vision AI Studio. I am ready to render your imagination. What shall we create today?",
        }]);
      }
    };

    fetchHistory();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isGenerating) return;

    const userMessage: Message = {
      id: uuidv4(),
      role: "user",
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsGenerating(true);

    try {
      const response = await axios.post("http://localhost:3001/api/video/generate", {
        prompt: input,
        userId: userId,
      });

      const videoData = response.data;
      const assistantMessageId = videoData._id;

      const assistantMessage: Message = {
        id: assistantMessageId,
        role: "assistant",
        content: "Initializing neural render... This may take up to 60 seconds.",
        status: "generating",
      };

      setMessages((prev) => [...prev, assistantMessage]);
      pollVideoStatus(assistantMessageId);
    } catch (error) {
      setMessages((prev) => [...prev, {
        id: uuidv4(),
        role: "assistant",
        content: "System error: Failed to initiate generation process.",
        status: "failed"
      }]);
      setIsGenerating(false);
    }
  };

  const pollVideoStatus = async (videoId: string) => {
    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`http://localhost:3001/api/video/${videoId}`);
        const video = response.data;

        if (video.status === "completed") {
          clearInterval(interval);
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === videoId
                ? {
                    ...msg,
                    content: "Neural render complete. Your vision is ready.",
                    status: "completed",
                    videoUrl: video.videoUrl,
                  }
                : msg
            )
          );
          setIsGenerating(false);
        } else if (video.status === "failed") {
          clearInterval(interval);
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === videoId
                ? {
                    ...msg,
                    content: "Render failed: " + (video.error || "Unknown compute error"),
                    status: "failed",
                  }
                : msg
            )
          );
          setIsGenerating(false);
        }
      } catch (error) {
        console.error("Polling error:", error);
      }
    }, 3000);
  };

  const clearHistory = () => {
    setMessages([{
      id: "welcome",
      role: "assistant",
      content: "Session cleared. What would you like to create next?",
    }]);
  };

  return (
    <div className="flex flex-col h-[750px] w-full glass-card rounded-[2.5rem] overflow-hidden mt-12 mb-20 relative border-emerald-500/10 shadow-2xl shadow-emerald-500/5">
      {/* Header */}
      <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-zinc-900/20 backdrop-blur-3xl">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <h2 className="font-bold text-white tracking-tight uppercase text-xs">Neural Video Engine v2.0</h2>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={clearHistory}
            className="p-2.5 hover:bg-white/5 rounded-2xl transition-all text-slate-400 hover:text-red-400"
            title="Clear Session"
          >
            <Trash2 className="w-5 h-5" />
          </button>
          <Link 
            href="/history"
            className="p-2.5 hover:bg-white/5 rounded-2xl transition-all text-slate-400 hover:text-emerald-400"
          >
            <History className="w-5 h-5" />
          </Link>
        </div>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-8 py-10 space-y-10 scroll-smooth custom-scrollbar"
      >
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex w-full",
                message.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              <div className={cn(
                "max-w-[85%] md:max-w-[70%] flex flex-col gap-4",
                message.role === "user" ? "items-end" : "items-start"
              )}>
                <div className={cn(
                  "text-sm font-medium leading-relaxed tracking-wide",
                  message.role === "user" ? "message-user" : "message-assistant"
                )}>
                  {message.content}
                </div>
                
                {message.status === "generating" && (
                  <div className="flex items-center gap-3 px-5 py-3 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl animate-pulse">
                    <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-tighter">Synthesizing...</span>
                  </div>
                )}

                {message.videoUrl && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full mt-2 group relative rounded-3xl overflow-hidden border border-white/5 aspect-video bg-black/80 shadow-2xl"
                  >
                    <video 
                      src={message.videoUrl} 
                      className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                      controls
                    />
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                      <a 
                        href={message.videoUrl} 
                        download 
                        className="p-3 bg-black/80 backdrop-blur-xl rounded-2xl text-white hover:bg-emerald-500 transition-all border border-white/10"
                      >
                        <Download className="w-5 h-5" />
                      </a>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Input Area */}
      <div className="p-8 bg-zinc-900/40 backdrop-blur-3xl border-t border-white/5">
        <div className="relative max-w-4xl mx-auto flex gap-4 items-center">
          <div className="relative flex-1 group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Describe your vision (e.g. 'Cyberpunk city in the rain')..."
              className="w-full glass-input rounded-2xl py-5 px-8 text-sm placeholder:text-slate-600 group-hover:border-white/10 transition-all"
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!input.trim() || isGenerating}
            className={cn(
              "premium-button p-4 rounded-2xl flex items-center justify-center disabled:opacity-20 disabled:grayscale transition-all",
              isGenerating ? "animate-pulse" : ""
            )}
          >
            {isGenerating ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6" />}
          </button>
        </div>
        <div className="flex justify-center gap-8 mt-6">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-black text-slate-700">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50" />
            4K Synthesis
          </div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-black text-slate-700">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-500/50" />
            Zero Latency Data
          </div>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-black text-slate-700">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/50" />
            MP4 Pro Export
          </div>
        </div>
      </div>
    </div>
  );
}
