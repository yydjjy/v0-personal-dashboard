// app/page.tsx
'use client';

import { useState } from 'react';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!prompt) return;
    setLoading(true);
    setResult('');

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();
      setResult(data.result || data.error || '生成失败');
    } catch (err) {
      setResult('请求失败，请检查网络或 API 配置');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-8 text-center">🎉 你的 Claude 中转站代码生成器</h1>
      
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="例如：生成一个现代的深色模式仪表盘页面，使用 Shadcn UI 和 Tailwind CSS..."
        className="w-full h-40 p-5 text-lg border border-gray-300 rounded-3xl focus:outline-none focus:border-black mb-6"
      />

      <button
        onClick={generate}
        disabled={loading}
        className="w-full bg-black text-white py-5 text-xl font-semibold rounded-3xl hover:bg-gray-800 disabled:bg-gray-400"
      >
        {loading ? '正在让 Claude 生成代码...' : '🚀 生成代码'}
      </button>

      {result && (
        <div className="mt-10">
          <h2 className="text-2xl font-bold mb-4">生成结果：</h2>
          <pre className="bg-gray-900 text-gray-100 p-8 rounded-3xl overflow-auto text-sm leading-relaxed whitespace-pre-wrap">
            {result}
          </pre>
        </div>
      )}
    </div>
  );
}
