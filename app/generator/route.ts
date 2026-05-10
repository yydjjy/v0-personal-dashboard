// app/api/generate/route.ts
import { generateText } from 'ai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { NextResponse } from 'next/server';

const anthropic = createAnthropic({
  baseURL: process.env.ANTHROPIC_BASE_URL,
});

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: '缺少 prompt 参数' }, { status: 400 });
    }

    const { text } = await generateText({
      model: anthropic('claude-opus-4-7'),   // apikey.fun 支持的模型
      system: `你是一个专业的 Next.js + Tailwind CSS + Shadcn UI 前端工程师。
               请严格按照用户需求生成干净、可直接运行的代码。`,
      prompt: prompt,
      temperature: 0.7,
      maxTokens: 8000,
    });

    return NextResponse.json({ result: text });
  } catch (error: any) {
    console.error('Claude API 调用错误:', error);
    return NextResponse.json(
      { error: error.message || '生成失败，请检查 API Key 或 Base URL' },
      { status: 500 }
    );
  }
}
