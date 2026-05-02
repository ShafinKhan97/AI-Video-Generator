import ChatInterface from "@/components/ChatInterface";
import { Sparkles, Video,Zap } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center">
      {/* Header / Nav */}
      <nav className="w-full max-w-7xl px-6 py-6 flex justify-between items-center animate-in fade-in slide-in-from-top-4 duration-1000">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Video className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tighter text-white">VISION<span className="text-emerald-500">AI</span></span>
        </div>
        
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <a href="#" className="hover:text-white transition-colors">Studio</a>
          <a href="#" className="hover:text-white transition-colors">Gallery</a>
          <a href="#" className="hover:text-white transition-colors">Pricing</a>
        </div>

        <button className="px-5 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium hover:bg-white/10 transition-all">
          Launch App
        </button>
      </nav>

      {/* Hero Section */}
      <div className="text-center px-4 pt-12 pb-4 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 text-xs font-semibold uppercase tracking-widest mb-2">
          <Zap className="w-3.5 h-3.5" />
          <span>Next-Gen Video Engine</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.1]">
          The Future of <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-emerald-500 to-cyan-500 animate-pulse">Cinematic Storytelling</span>
        </h1>
        <p className="text-slate-400 max-w-xl mx-auto text-lg leading-relaxed font-medium">
          Transform your creative thoughts into 4K-ready video sequences instantly with the world&apos;s most advanced generative AI.
        </p>
      </div>

      <div className="w-full max-w-5xl px-4">
        <ChatInterface />
      </div>

      <footer className="py-12 text-slate-600 text-sm">
        © 2026 VISION AI Studio. All rights reserved.
      </footer>
    </main>
  );
}
