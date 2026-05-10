// app/api/generate/route.ts
import { generateText } from 'ai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { NextResponse } from 'next/server';

// 创建自定义 Anthropic 实例（走你的中转站）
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
      model: anthropic('claude-opus-4-7'),     // ← 改成你中转站支持的模型名称
      system: `你是一个专业的 Next.js + Tailwind CSS + Shadcn UI 前端工程师。
               请严格按照用户需求生成干净、可直接运行的代码。
               代码必须包含完整的页面组件、样式和必要的说明。`,
      prompt: prompt,
      temperature: 0.7,
      maxTokens: 8000,
    });

    return NextResponse.json({ result: text });
  } catch (error: any) {
    console.error(error);
    return NextResponse.json(
      { error: '生成失败，请检查 API Key 或 Base URL 是否正确' },
      { status: 500 }
    );
  }
}
