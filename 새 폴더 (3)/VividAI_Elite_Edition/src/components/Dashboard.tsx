"use client";

import { Zap, Loader2, Link as LinkIcon, Sparkles, Video } from "lucide-react";
import { useState } from "react";

interface ScrapedData {
    title: string;
    image: string;
}

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || "vivid_dev@admin.com";

export default function Dashboard() {
    const [url, setUrl] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isVideoLoading, setIsVideoLoading] = useState(false);
    const [scrapedData, setScrapedData] = useState<ScrapedData | null>(null);
    const [copies, setCopies] = useState<string[]>([]);
    const [error, setError] = useState("");
    const [user, setUser] = useState<any>(null);
    const [credits, setCredits] = useState(0);

    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUser(user);
                const { data } = await supabase
                    .from("profiles")
                    .select("credits")
                    .eq("id", user.id)
                    .single();
                if (data) setCredits(data.credits);
            }
        };
        checkUser();
    }, []);

    const handleGenerate = async () => {
        if (!url) return;

        // Credit check (Bypass for Admin)
        const isAdmin = user?.email === ADMIN_EMAIL;
        if (!isAdmin && credits < 6) {
            setError("크레딧이 부족합니다. 요금제 페이지에서 충전해주세요.");
            return;
        }

        setIsLoading(true);
        setError("");
        setScrapedData(null);
        setCopies([]);

        try {
            // 1. Scraping
            const scrapeRes = await fetch("/api/scrape", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url }),
            });
            const scrapeData = await scrapeRes.json();
            if (scrapeData.error) throw new Error(scrapeData.error);
            setScrapedData(scrapeData);

            // 2. Generate Copies
            const genRes = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: scrapeData.title }),
            });
            const genData = await genRes.json();
            if (genData.error) throw new Error(genData.error);
            setCopies(genData.copies);

            // 3. Deduct Credits (if not admin)
            if (!isAdmin && user) {
                const { error: creditError } = await supabase
                    .from("profiles")
                    .update({ credits: credits - 6 })
                    .eq("id", user.id);
                if (creditError) console.error("Credit deduction failed:", creditError);
                else setCredits(prev => prev - 6);
            }

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateVideo = async () => {
        if (!scrapedData || copies.length === 0) return;
        setIsVideoLoading(true);

        try {
            const res = await fetch("/api/video", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: scrapedData.title,
                    image: scrapedData.image,
                    copies: copies,
                }),
            });

            const data = await res.json();
            if (data.error) throw new Error(data.error);

            // Save to mock storage
            const newVideo = {
                id: data.renderId,
                title: scrapedData.title,
                url: "", // will be updated when done
                status: "render",
                createdAt: new Date().toLocaleDateString(),
            };

            const existingVideos = JSON.parse(localStorage.getItem("toktak_videos") || "[]");
            localStorage.setItem("toktak_videos", JSON.stringify([newVideo, ...existingVideos]));

            alert("영상 제작이 시작되었습니다! '에셋 라이브러리' 메뉴에서 확인하세요.");
        } catch (err: any) {
            alert("영상 제작 중 오류가 발생했습니다: " + err.message);
        } finally {
            setIsVideoLoading(false);
        }
    };

    return (
        <div className={`flex-1 flex flex-col items-center px-6 transition-all duration-700 bg-[#050505] text-white ${scrapedData ? 'py-16' : 'justify-center -mt-20'}`}>
            <div className="text-center space-y-6 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#7B2CBF]/30 bg-[#7B2CBF]/10 text-[#00E5FF] text-xs font-black tracking-widest uppercase mb-4 purple-glow">
                    <Sparkles className="w-3 h-3" />
                    Next-Gen AI Marketing
                </div>
                <h1 className="text-5xl font-black tracking-tighter sm:text-7xl leading-tight">
                    Vision to <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7B2CBF] to-[#00E5FF]">Performance.</span>
                </h1>
                <p className="text-lg leading-relaxed text-gray-400 font-medium max-w-2xl mx-auto">
                    단 하나의 URL로 잠재 고객의 시선을 사로잡는 고효율 비디오 에셋과 <br />
                    전략적인 광고 카피를 즉시 생성하여 마케팅 성과를 극대화하세요.
                </p>
            </div>

            <div className="mt-16 w-full max-w-4xl relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-[#7B2CBF]/20 to-[#00E5FF]/20 rounded-[3rem] blur-3xl opacity-30" />
                <div className="relative flex items-center glass rounded-3xl border border-white/10 p-2.5 shadow-2xl transition-all focus-within:border-[#00E5FF]/50 focus-within:ring-1 ring-[#00E5FF]/20">
                    <div className="pl-6 text-gray-500">
                        <LinkIcon className="w-5 h-5" />
                    </div>
                    <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="분석할 상품 URL 또는 캠페인 키워드를 입력하세요."
                        className="flex-1 px-4 py-5 outline-none text-white placeholder:text-gray-600 font-bold bg-transparent text-lg"
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={isLoading || !url}
                        className="flex items-center gap-3 bg-white text-black hover:bg-gray-200 disabled:opacity-30 font-black px-10 py-5 rounded-2xl transition-all group scale-100 active:scale-95 shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:shadow-[0_0_40px_rgba(255,255,255,0.15)]"
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "에셋 생성"}
                        <div className="h-4 w-px bg-black/10 mx-1" />
                        <span className="flex items-center gap-1.5 opacity-80 text-xs">
                            <Zap className="w-3.5 h-3.5 fill-black stroke-none neon-glow" />
                            6
                        </span>
                    </button>
                </div>

                {error && <p className="mt-6 text-center text-sm text-red-400 font-bold bg-red-400/10 py-3 rounded-xl border border-red-400/20">{error}</p>}

                {!scrapedData && !isLoading && (
                    <div className="mt-8 flex items-center justify-center gap-8 text-[11px] font-black uppercase tracking-[0.2em] text-gray-600">
                        <button className="flex items-center gap-2 hover:text-[#00E5FF] transition-colors border-b border-white/5 pb-1">
                            고급 분석 모드
                        </button>
                        <button className="flex items-center gap-2 hover:text-[#7B2CBF] transition-colors border-b border-white/5 pb-1">
                            트렌드 태그 보기
                        </button>
                    </div>
                )}
            </div>

            {/* Results Section */}
            {scrapedData && (
                <div className="mt-20 w-full max-w-5xl space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Summary Card */}
                        <div className="lg:col-span-5 glass rounded-[3rem] p-8 border border-white/10 flex flex-col gap-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#00E5FF]/5 blur-3xl rounded-full" />
                            {scrapedData.image && (
                                <div className="relative group">
                                    <div className="absolute -inset-2 bg-gradient-to-br from-[#7B2CBF] to-[#00E5FF] rounded-[2.5rem] blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
                                    <img src={scrapedData.image} alt={scrapedData.title} className="w-full aspect-square object-cover rounded-[2rem] bg-black/40 border border-white/10 relative" />
                                </div>
                            )}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-[#00E5FF]">
                                    <LinkIcon className="w-4 h-4" />
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Analyze Report</span>
                                </div>
                                <h2 className="text-2xl font-black text-white leading-tight">{scrapedData.title}</h2>
                                <button
                                    onClick={handleCreateVideo}
                                    disabled={isVideoLoading || copies.length === 0}
                                    className="w-full bg-gradient-to-r from-[#7B2CBF] to-[#6A1B9A] text-white px-8 py-5 rounded-2xl font-black shadow-2xl hover:brightness-110 transition-all flex items-center justify-center gap-3 disabled:opacity-50 text-sm uppercase tracking-widest purple-glow"
                                >
                                    {isVideoLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Video className="w-5 h-5" />}
                                    Generate V-Asset
                                </button>
                            </div>
                        </div>

                        {/* Copies Grid */}
                        <div className="lg:col-span-7 space-y-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3 text-white">
                                    <Sparkles className="w-6 h-6 text-[#00E5FF] neon-glow" />
                                    <h3 className="text-xl font-black tracking-tight uppercase">AI Strategic Copy</h3>
                                </div>
                                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Optimized for Reels</span>
                            </div>

                            <div className="grid gap-4">
                                {copies.length > 0 ? (
                                    copies.map((copy, index) => (
                                        <div key={index} className="glass p-8 rounded-[2rem] border border-white/5 hover:border-[#00E5FF]/30 transition-all cursor-pointer group hover:bg-white/[0.02] relative overflow-hidden">
                                            <div className="absolute top-4 right-6 text-[10px] font-black text-white/10 group-hover:text-[#00E5FF]/20 transition-colors">0{index + 1}</div>
                                            <p className="text-gray-300 font-bold leading-relaxed pr-8 group-hover:text-white transition-colors">{copy}</p>
                                        </div>
                                    ))
                                ) : (
                                    <div className="flex flex-col items-center justify-center p-20 glass rounded-[2rem] border border-dashed border-white/10 text-center gap-4">
                                        <Loader2 className="w-8 h-8 text-[#7B2CBF] animate-spin" />
                                        <p className="text-[11px] text-gray-500 font-black uppercase tracking-[0.2em]">Strategizing Copywriting...</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <button className="fixed bottom-10 right-10 flex items-center gap-3 bg-[#050505] text-white border border-white/10 glass px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:border-[#00E5FF]/50 transition-all shadow-2xl active:scale-95 group">
                <div className="w-8 h-8 bg-gradient-to-br from-[#7B2CBF] to-[#00E5FF] rounded-lg flex items-center justify-center purple-glow">
                    <Zap className="w-4 h-4 text-white fill-white" />
                </div>
                Support Bot
            </button>
        </div>
    );
}
