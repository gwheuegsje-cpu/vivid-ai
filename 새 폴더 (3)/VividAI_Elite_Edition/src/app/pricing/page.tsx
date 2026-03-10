"use client";

import { Check, Zap, Crown, Rocket } from "lucide-react";
import Link from "next/link";

const plans = [
    {
        name: "Starter",
        price: "0",
        description: "AI 마케팅의 가능성을 탐색하기 위한 기본 플랜",
        features: [
            "환영 크레딧 30개 기본 제공",
            "AI 전략 카피 생성 (일 10회)",
            "표준 에셋 9:16 비디오 생성",
            "커뮤니티 기술 지원",
        ],
        icon: Rocket,
        color: "bg-white/5 border border-white/10",
        textColor: "text-white",
        buttonColor: "bg-white/10 border border-white/20 text-white hover:bg-white/20"
    },
    {
        name: "Pro",
        price: "29,000",
        description: "본격적인 성장을 가속화하는 비즈니스 파트너 플랜",
        features: [
            "프리미엄 크레딧 500개 지급",
            "AI 광고 카피 생성 무제한",
            "고성능 V-Asset 템플릿 제공",
            "워터마크 없는 깨끗한 영상",
            "VIP 전담 채널 우선 지원",
        ],
        icon: Zap,
        popular: true,
        color: "bg-[#050505] border-2 border-[#7B2CBF] purple-glow",
        textColor: "text-white",
        buttonColor: "bg-gradient-to-r from-[#7B2CBF] to-[#6A1B9A] text-white hover:brightness-110 shadow-[0_0_20px_rgba(123,44,191,0.3)]"
    },
    {
        name: "Enterprise",
        price: "99,000",
        description: "대규모 캠페인과 멀티 채널 관리를 위한 전문가 플랜",
        features: [
            "볼륨 크레딧 2,000개 지급",
            "다중 브랜드 계정 중앙 관리",
            "커스텀 브랜드 템플릿 제작",
            "Full API 및 Webhook 연동",
            "1:1 온보딩 및 마케팅 컨설팅",
        ],
        icon: Crown,
        color: "glass border border-white/10",
        textColor: "text-white",
        buttonColor: "bg-white text-black hover:bg-gray-200"
    },
];

export default function PricingPage() {
    return (
        <div className="flex-1 bg-[#050505] py-20 px-6 lg:px-12 text-white">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-24">
                    <h2 className="text-[10px] font-black text-[#00E5FF] uppercase tracking-[0.4em] mb-4 neon-glow">Elite Pricing Plans</h2>
                    <h1 className="text-5xl font-black sm:text-7xl mb-8 tracking-tighter leading-tight">
                        데이터로 증명되는 <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7B2CBF] to-[#00E5FF]">압도적인 성과.</span>
                    </h1>
                    <p className="max-w-3xl mx-auto text-lg text-gray-400 font-medium">
                        복잡한 구독 절차 없이 명확한 크레딧 정책으로 <br />필요한 순간에 가장 강력한 AI 마케팅 에셋을 화보하세요.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {plans.map((plan) => (
                        <div
                            key={plan.name}
                            className={`relative rounded-[3rem] p-10 flex flex-col transition-all duration-500 hover:translate-y-[-8px] ${plan.color} ${plan.popular ? 'scale-105 z-10' : ''}`}
                        >
                            {plan.popular && (
                                <div className="absolute top-0 right-12 -translate-y-1/2 bg-[#00E5FF] text-black px-6 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-[0_0_20px_rgba(0,229,255,0.4)]">
                                    Best Performance
                                </div>
                            )}

                            <div className="flex items-center gap-5 mb-8">
                                <div className={`p-4 rounded-2xl ${plan.popular ? 'bg-[#7B2CBF]/20' : 'bg-white/5'}`}>
                                    <plan.icon className={`w-7 h-7 ${plan.popular ? 'text-[#00E5FF]' : 'text-gray-400'}`} />
                                </div>
                                <h3 className="text-3xl font-black tracking-tight">{plan.name}</h3>
                            </div>

                            <div className="mb-8">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-5xl font-black">₩{plan.price}</span>
                                    <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">/mo</span>
                                </div>
                                <p className={`mt-4 text-sm font-medium text-gray-400 leading-relaxed`}>{plan.description}</p>
                            </div>

                            <ul className="space-y-5 mb-12 flex-1">
                                {plan.features.map((feature) => (
                                    <li key={feature} className="flex items-start gap-4">
                                        <div className={`mt-1.5 p-0.5 rounded-full ${plan.popular ? 'bg-[#00E5FF]/20' : 'bg-white/10'}`}>
                                            <Check className={`w-3.5 h-3.5 ${plan.popular ? 'text-[#00E5FF]' : 'text-gray-400'}`} />
                                        </div>
                                        <span className="text-[13px] font-bold text-gray-300">{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <button className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-2xl active:scale-95 ${plan.buttonColor}`}>
                                Activate {plan.name}
                            </button>
                        </div>
                    ))}
                </div>

                <div className="mt-24 text-center">
                    <p className="text-gray-600 text-xs font-black uppercase tracking-[0.2em] mb-8">Securely processed by Toss Payments</p>
                    <div className="flex flex-wrap justify-center gap-12 grayscale opacity-20 hover:opacity-40 transition-opacity">
                        <span className="font-black text-2xl tracking-tighter">VISA</span>
                        <span className="font-black text-2xl tracking-tighter">MASTERCARD</span>
                        <span className="font-black text-2xl tracking-tighter">APPLE PAY</span>
                        <span className="font-black text-2xl tracking-tighter">SAMSUNG PAY</span>
                        <span className="font-black text-2xl tracking-tighter">GOOGLE PAY</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
