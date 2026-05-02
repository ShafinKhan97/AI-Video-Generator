"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Download, Play, Calendar, Sparkles } from "lucide-react";
import Link from "next/link";
import axios from "axios";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Video {
  _id: string;
  prompt: string;
  videoUrl: string;
  status: string;
  createdAt: string;
}

export default function HistoryPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      const userId = localStorage.getItem("ai_video_user_id");
      if (!userId) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await axios.get(`http://localhost:3001/api/video/history/${userId}`);
        setVideos(response.data);
      } catch (error) {
        console.error("Failed to fetch history:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, []);

  return (
    <main className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link 
            href="/" 
            className="p-2 hover:bg-white/5 rounded-lg transition-colors border border-white/10"
          >
            <ArrowLeft className="w-5 h-5 text-slate-400" />
          </Link>
          <h1 className="text-3xl font-bold">Your Generations</h1>
        </div>
        <div className="text-sm text-slate-400 bg-white/5 px-4 py-2 rounded-full border border-white/10">
          {videos.length} videos generated
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card aspect-video rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 glass-card rounded-3xl border-dashed border-white/10">
          <div className="p-4 bg-purple-500/10 rounded-full mb-4">
            <Sparkles className="w-8 h-8 text-purple-400" />
          </div>
          <h2 className="text-xl font-semibold mb-2">No videos yet</h2>
          <p className="text-slate-400 mb-6">Start generating your first AI video today!</p>
          <Link href="/" className="premium-button">
            Create Video
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video, index) => (
            <motion.div
              key={video._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-card rounded-2xl overflow-hidden group"
            >
              <div className="aspect-video relative bg-black/40">
                {video.status === "completed" ? (
                  <>
                    <video 
                      src={video.videoUrl} 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                      <a 
                        href={video.videoUrl} 
                        download 
                        className="p-3 bg-white text-black rounded-full hover:scale-110 transition-transform"
                      >
                        <Download className="w-5 h-5" />
                      </a>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full gap-2">
                    <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-slate-400 capitalize">{video.status}</span>
                  </div>
                )}
              </div>
              <div className="p-4 space-y-3">
                <p className="text-sm line-clamp-2 text-slate-200 font-medium leading-relaxed h-10">
                  {video.prompt}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <div className="flex items-center gap-2 text-[10px] text-slate-500">
                    <Calendar className="w-3 h-3" />
                    {new Date(video.createdAt).toLocaleDateString()}
                  </div>
                  <div className={cn(
                    "px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider",
                    video.status === "completed" ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-400"
                  )}>
                    {video.status}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </main>
  );
}
