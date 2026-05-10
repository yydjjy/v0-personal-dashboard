// app/generator/page.tsx
'use client';

import { useState } from 'react';

export default function GeneratorPage() {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!prompt.trim()) return;
    
    setLoading(true);
    setResult('');

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();
      setResult(data.result || data.error || '生成失败，请检查中转站 API');
    } catch (err) {
      setResult('请求失败，请检查网络或 API 配置');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2 text-center flex items-center justify-center gap-3">
          🎨 Claude 中转站代码生成器
        </h1>
        <p className="text-gray-400 text-center mb-10">
          直接消耗你自己的中转站 token • 不消耗 Vercel credit
        </p>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="例如：生成一个现代的深色模式仪表盘页面，使用 Shadcn UI 和 Tailwind CSS，包含侧边栏和统计卡片..."
          className="w-full h-48 p-6 text-lg bg-gray-900 border border-gray-700 rounded-3xl focus:outline-none focus:border-blue-500 resize-none"
        />

        <button
          onClick={generate}
          disabled={loading}
          className="mt-6 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 py-6 text-xl font-semibold rounded-3xl transition-colors"
        >
          {loading ? 'Claude 正在生成中...' : '🚀 开始生成代码'}
        </button>

        {result && (
          <div className="mt-12">
            <h2 className="text-2xl font-semibold mb-4">生成结果：</h2>
            <pre className="bg-gray-900 p-8 rounded-3xl overflow-auto text-sm leading-relaxed text-gray-100 whitespace-pre-wrap border border-gray-700">
              {result}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
