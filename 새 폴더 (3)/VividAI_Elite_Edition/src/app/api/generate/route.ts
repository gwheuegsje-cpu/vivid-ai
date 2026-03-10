import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    try {
        if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.includes('YOUR_')) {
            return NextResponse.json({ message: 'Build mode / Missing configuration' }, { status: 503 });
        }

        const OpenAI = (await import('openai')).default;
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
        const { title } = await req.json();

        if (!title) {
            return NextResponse.json({ error: 'Product title is required' }, { status: 400 });
        }

        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                {
                    role: 'system',
                    content: '당신은 인스타그램 릴스 광고 전문가입니다. 사용자의 시선을 단번에 사로잡을 수 있는 자극적이고 매력적인 광고 카피 3가지를 생성하세요. 각 카피는 번호를 매겨 한 줄씩 작성하세요.',
                },
                {
                    role: 'user',
                    content: `다음 상품에 대한 광고 카피 3종을 작성해줘: "${title}"`,
                },
            ],
        });

        const content = response.choices[0].message.content || '';
        const copies = content.split('\n').filter(line => line.trim().length > 0).slice(0, 3);

        return NextResponse.json({ copies });
    } catch (error: any) {
        console.error('OpenAI error:', error.message);
        return NextResponse.json({ error: 'Failed to generate copies' }, { status: 500 });
    }
}
