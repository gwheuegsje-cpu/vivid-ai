"use client";

export const dynamic = 'force-dynamic';

import { Video, Download, Clock, CheckCircle, AlertCircle, Trash2, Loader2, Sparkles, QrCode, Smartphone, X } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { supabase } from "@/lib/supabase";

interface VideoContent {
    id: string;
    render_id: string;
    title: string;
    url: string;
    status: 'render' | 'done' | 'error';
    created_at: string;
}

export default function ContentsPage() {
    const [videos, setVideos] = useState<VideoContent[]>([]);
    const [selectedVideo, setSelectedVideo] = useState<VideoContent | null>(null);

    useEffect(() => {
        const fetchVideos = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data } = await supabase
                    .from('videos')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false });
                if (data) setVideos(data as any);
            }
        };
        fetchVideos();

        // Real-time subscription for video status changes
        const channel = supabase
            .channel('video_updates')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'videos' }, () => {
                fetchVideos();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    useEffect(() => {
        const pollingVideos = videos.filter(v => v.status === 'render');
        if (pollingVideos.length === 0) return;

        const interval = setInterval(async () => {
            await Promise.all(videos.map(async (v) => {
                if (v.status !== 'render') return;

                try {
                    const res = await fetch(`/api/video?id=${v.render_id}`);
                    const data = await res.json();

                    if (data.status === 'completed') {
                        await supabase
                            .from('videos')
                            .update({ status: 'done', url: data.url })
                            .eq('render_id', v.render_id);
                    } else if (data.status === 'failed') {
                        await supabase
                            .from('videos')
                            .update({ status: 'error' })
                            .eq('render_id', v.render_id);
                    }
                } catch (error) {
                    console.error('Status check failed:', error);
                }
            }));
        }, 5000);

        return () => clearInterval(interval);
    }, [videos]);

    const handleDelete = async (id: string) => {
        const { error } = await supabase.from('videos').delete().eq('id', id);
        if (!error) {
            setVideos(videos.filter(v => v.id !== id));
        }
    };

    return (
        <div className="flex-1 bg-[#050505] p-10 lg:p-16 text-white min-h-screen relative">
            {/* QR Modal Overlay */}
            {selectedVideo && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl animate-in fade-in duration-300">
                    <div className="glass rounded-[3rem] p-12 border border-white/10 max-w-sm w-full text-center space-y-8 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#00E5FF]/5 blur-3xl" />
                        <button onClick={() => setSelectedVideo(null)} className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/5 transition-colors">
                            <X className="w-6 h-6 text-gray-400" />
                        </button>
                        <div className="space-y-2">
                            <h3 className="text-2xl font-black text-white tracking-tighter uppercase italic">Mobile Sync</h3>
                            <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">핸드폰으로 스캔하여 즉시 다운로드</p>
                        </div>
                        <div className="p-4 bg-white rounded-3xl mx-auto inline-block border-8 border-white shadow-[0_0_50px_rgba(255,255,255,0.1)]">
                            <QRCodeSVG value={selectedVideo.url} size={200} />
                        </div>
                        <div className="flex flex-col gap-3 pt-4">
                            <Smartphone className="w-8 h-8 text-[#00E5FF] mx-auto animate-bounce" />
                            <p className="text-[10px] text-gray-600 font-black uppercase tracking-[0.2em]">QR Code generated for Vivid AI Assets</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto">
                <header className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="space-y-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/5 bg-white/5 text-gray-400 text-[10px] font-black uppercase tracking-widest">
                            Management Center
                        </div>
                        <h1 className="text-4xl font-black text-white tracking-tighter">에셋 라이브러리</h1>
                        <p className="text-gray-400 font-medium">생성된 모든 고효율 V-Asset 광고 에셋을 관리하고 배포하세요.</p>
                    </div>
                    <Link href="/" className="bg-white text-black px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl hover:bg-gray-200 transition-all flex items-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        Create New Asset
                    </Link>
                </header>

                {videos.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-40 glass rounded-[3rem] border border-dashed border-white/10 text-center gap-8 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/[0.02] pointer-events-none" />
                        <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-center purple-glow relative z-10">
                            <Video className="w-10 h-10 text-gray-500" />
                        </div>
                        <div className="space-y-3 relative z-10">
                            <h3 className="text-2xl font-black text-white tracking-tight">아직 생성된 에셋이 없습니다.</h3>
                            <p className="text-sm text-gray-500 font-medium">캠페인 대시보드에서 URL 한 줄로 첫 번째 에셋을 만들어보세요!</p>
                        </div>
                        <Link href="/" className="relative z-10 bg-[#7B2CBF] text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl hover:brightness-110 transition-all purple-glow">
                            Create First Asset
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {videos.map((video) => (
                            <div key={video.id} className="glass rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl group transition-all duration-500 hover:translate-y-[-8px] hover:border-[#00E5FF]/20 relative">
                                <div className="aspect-[9/16] bg-black/60 relative overflow-hidden">
                                    {video.status === 'done' ? (
                                        <video
                                            src={video.url}
                                            controls
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-white px-12 text-center space-y-4">
                                            {video.status === 'render' ? (
                                                <>
                                                    <Loader2 className="w-12 h-12 text-[#00E5FF] animate-spin neon-glow" />
                                                    <div className="space-y-2">
                                                        <p className="text-sm font-black uppercase tracking-widest">Asset Rendering</p>
                                                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Estimated time: 1~2 min</p>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    <AlertCircle className="w-12 h-12 text-red-500 shadow-[0_0_20px_rgba(239,68,68,0.3)]" />
                                                    <div className="space-y-2">
                                                        <p className="text-sm font-black uppercase tracking-widest text-red-400">Rendering Latency</p>
                                                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider text-red-400/60">Check API Configuration</p>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    )}
                                    <div className="absolute top-6 right-6 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all flex flex-col gap-2">
                                        <button
                                            onClick={() => handleDelete(video.id)}
                                            className="p-3 bg-red-500/10 backdrop-blur-xl rounded-xl text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white transition-all shadow-2xl"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => setSelectedVideo(video)}
                                            disabled={video.status !== 'done'}
                                            className="p-3 bg-white/10 backdrop-blur-xl rounded-xl text-white border border-white/20 hover:bg-white hover:text-black transition-all shadow-2xl disabled:opacity-30"
                                        >
                                            <QrCode className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                                <div className="p-8">
                                    <div className="flex items-center gap-2.5 mb-4">
                                        {video.status === 'done' ? (
                                            <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                                        ) : (
                                            <div className="w-2 h-2 rounded-full bg-[#00E5FF] animate-pulse neon-glow" />
                                        )}
                                        <span className="text-[10px] uppercase font-black tracking-[0.2em] text-gray-500">
                                            {video.status === 'done' ? 'Deploy Ready' : 'Processing Agent'}
                                        </span>
                                    </div>
                                    <h3 className="font-black text-lg text-white truncate mb-8 tracking-tight">{video.title}</h3>

                                    {video.status === 'done' ? (
                                        <div className="space-y-4 pt-6 border-t border-white/5">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] text-gray-600 font-black uppercase tracking-widest">{new Date(video.created_at).toLocaleDateString()}</span>
                                                <span className="text-[10px] text-[#00E5FF] font-black uppercase tracking-widest neon-glow">Elite Output</span>
                                            </div>
                                            <a
                                                href={video.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full bg-[#00E5FF] text-black h-16 rounded-[1.25rem] font-black text-xs uppercase tracking-[0.25em] shadow-[0_0_30px_rgba(0,229,255,0.2)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
                                            >
                                                <Download className="w-5 h-5" />
                                                Elite Download
                                            </a>
                                        </div>
                                    ) : (
                                        <div className="pt-6 border-t border-white/5 opacity-30 cursor-not-allowed">
                                            <div className="w-full bg-white/5 text-gray-500 h-16 rounded-[1.25rem] font-black text-xs uppercase tracking-[0.25em] flex items-center justify-center gap-3">
                                                <Download className="w-5 h-5" />
                                                Locked
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
