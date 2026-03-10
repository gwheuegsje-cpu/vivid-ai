import { NextRequest, NextResponse } from 'next/server';

const SHOTSTACK_API_KEY = process.env.SHOTSTACK_API_KEY || 'v0_test_key'; // user should set this
const SHOTSTACK_URL = 'https://api.shotstack.io/stage/render';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    try {
        // Build-time safety check
        if (!process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('YOUR_')) {
            return NextResponse.json({ message: 'Build mode / Missing configuration' }, { status: 503 });
        }

        const { title, image, copies } = await req.json();

        if (!title || !image || !copies) {
            return NextResponse.json({ error: 'Title, image, and copies are required' }, { status: 400 });
        }

        // Shotstack Timeline JSON for 9:16 Vertical Video (High Performance Tuning)
        const timeline = {
            timeline: {
                background: "#050505",
                tracks: [
                    {
                        clips: [
                            // Text overlays for AI copies (Enhanced Subtitles)
                            {
                                asset: {
                                    type: "html",
                                    html: `
                                        <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
                                            <div style="background: rgba(123, 44, 191, 0.9); padding: 30px 50px; border-radius: 30px; box-shadow: 0 0 50px rgba(0,0,0,0.5); border: 4px solid rgba(0, 229, 255, 0.5);">
                                                <p style="color: #ffffff; font-size: 56px; text-align: center; font-family: 'Pretendard', sans-serif; font-weight: 900; margin: 0; line-height: 1.2; letter-spacing: -2px;">
                                                    ${copies[0]}
                                                </p>
                                            </div>
                                        </div>
                                    `,
                                    width: 1080,
                                    height: 1920
                                },
                                start: 0,
                                length: 3,
                                transition: { in: "zoomIn", out: "fade" }
                            },
                            {
                                asset: {
                                    type: "html",
                                    html: `
                                        <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
                                            <div style="background: rgba(0, 0, 0, 0.9); padding: 30px 50px; border-radius: 30px; box-shadow: 0 0 50px rgba(0,0,0,0.5); border: 4px solid #7B2CBF;">
                                                <p style="color: #00E5FF; font-size: 56px; text-align: center; font-family: 'Pretendard', sans-serif; font-weight: 900; margin: 0; line-height: 1.2; letter-spacing: -2px;">
                                                    ${copies[1]}
                                                </p>
                                            </div>
                                        </div>
                                    `,
                                    width: 1080,
                                    height: 1920
                                },
                                start: 3,
                                length: 3,
                                transition: { in: "zoomIn", out: "fade" }
                            }
                        ]
                    },
                    {
                        clips: [
                            // Watermark Layer
                            {
                                asset: {
                                    type: "html",
                                    html: `
                                        <div style="width: 100%; height: 100%; position: relative;">
                                            <div style="position: absolute; bottom: 80px; left: 0; right: 0; text-align: center;">
                                                <span style="background: rgba(255,255,255,0.1); backdrop-filter: blur(10px); color: #ffffff; padding: 10px 20px; border-radius: 100px; font-family: 'Pretendard', sans-serif; font-weight: 900; font-size: 24px; opacity: 0.6; tracking: 2px;">
                                                    @VividAI_Official
                                                </span>
                                            </div>
                                        </div>
                                    `,
                                    width: 1080,
                                    height: 1920
                                },
                                start: 0,
                                length: 6
                            }
                        ]
                    },
                    {
                        clips: [
                            // Main product image with Zoom-in Motion
                            {
                                asset: {
                                    type: "image",
                                    src: image
                                },
                                start: 0,
                                length: 6,
                                fit: "cover",
                                scale: 1.1,
                                motion: "zoomIn"
                            }
                        ]
                    }
                ]
            },
            output: {
                format: "mp4",
                resolution: "hd",
                aspectRatio: "9:16"
            }
        };

        const response = await axios.post(SHOTSTACK_URL, timeline, {
            headers: {
                'x-api-key': SHOTSTACK_API_KEY,
                'Content-Type': 'application/json'
            }
        });

        // Save to Supabase for persistence
        const { createClient } = await import('@supabase/supabase-js');
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
        );

        // Get user from session (Assuming cookie-based auth or passed in headers, but for API we might need to verify JWT)
        // For simplicity in this flow, we'll try to get the user from the token if possible, 
        // or the user can pass their ID. Here we'll try to infer it.
        const { data: { user } } = await supabase.auth.getUser(req.headers.get('Authorization')?.split(' ')[1] || '');

        if (user) {
            await supabase.from('videos').insert({
                render_id: response.data.response.id,
                user_id: user.id,
                title: title,
                status: 'render'
            });
        }

        return NextResponse.json({
            message: 'Video rendering started',
            renderId: response.data.response.id
        });

    } catch (error: any) {
        console.error('Video generation error:', error.response?.data || error.message);
        return NextResponse.json({ error: 'Failed to start video rendering' }, { status: 500 });
    }
}

// GET handler to check status
export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    try {
        const axios = (await import('axios')).default;
        const response = await axios.get(`${SHOTSTACK_URL}/${id}`, {
            headers: { 'x-api-key': SHOTSTACK_API_KEY }
        });
        return NextResponse.json(response.data.response);
    } catch (error: any) {
        return NextResponse.json({ error: 'Failed to check status' }, { status: 500 });
    }
}
