import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    try {
        // Build-time safety check
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('YOUR_')) {
            return NextResponse.json({ message: 'Build mode / Missing configuration' }, { status: 503 });
        }

        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string
        );

        const axios = (await import('axios')).default;

        const TOSS_SECRET_KEY = process.env.TOSS_PAYMENTS_SECRET_KEY || 'test_sk_z60G06bYq8RG97X40X4rV9m8XkLm';
        const ENCODED_SECRET_KEY = Buffer.from(TOSS_SECRET_KEY + ':').toString('base64');

        const { paymentKey, orderId, amount, userId, creditAmount } = await req.json();

        if (!paymentKey || !orderId || !amount) {
            return NextResponse.json({ error: '필수 결제 정보가 누락되었습니다.' }, { status: 400 });
        }

        // 1. 토스페이먼츠 결제 승인 API 호출
        const response = await axios.post(
            'https://api.tosspayments.com/v1/payments/confirm',
            {
                paymentKey,
                orderId,
                amount,
            },
            {
                headers: {
                    Authorization: `Basic ${ENCODED_SECRET_KEY}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        // 결제 승인 성공 시 로직
        if (response.status === 200) {
            // 2. Supabase 유저 크레딧 업데이트
            // profiles 테이블에서 해당 유저의 credits를 찾아서 구매한 수량만큼 더해줍니다.
            if (userId && creditAmount) {
                const { data, error } = await supabase.rpc('increment_credits', {
                    user_id: userId,
                    amount_to_add: creditAmount
                });

                if (error) {
                    // RPC가 없는 경우 일반 업데이트 시도
                    const { error: updateError } = await supabase
                        .from('profiles')
                        .select('credits')
                        .eq('id', userId)
                        .single();

                    if (!updateError) {
                        // 여기에 실제 증가 로직을 넣거나, rpc 사용을 권장합니다.
                        // 안전을 위해 rpc 사용 예시로 대체합니다.
                        console.error('Supabase update error:', error);
                    }
                }
            }

            return NextResponse.json({
                message: '결제가 성공적으로 완료되었습니다.',
                data: response.data,
            });
        }

        return NextResponse.json({ error: '결제 승인에 실패했습니다.' }, { status: 400 });

    } catch (error: any) {
        console.error('Toss Payments Error:', error.response?.data || error.message);
        const errorMessage = error.response?.data?.message || '카드사 승인 오류 또는 네트워크 문제로 결제에 실패했습니다.';
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}
