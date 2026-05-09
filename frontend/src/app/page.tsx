import React from 'react';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-br from-gray-900 to-black text-white relative overflow-hidden">
      {/* Abstract background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-dark/20 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-900/20 blur-[120px]"></div>
      </div>

      <div className="z-10 text-center max-w-4xl backdrop-blur-sm bg-white/5 p-12 rounded-3xl border border-white/10 shadow-2xl">
        <h1 className="text-6xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
          JPOT Analytics
        </h1>
        <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
          The autonomous AI-driven enterprise data platform. 
          Upload data, instantly generate insights, and automate your executive reporting.
        </p>
        
        <div className="flex gap-6 justify-center">
          <Link href="/dashboard" className="px-8 py-4 bg-primary hover:bg-primary-dark transition-all rounded-full font-semibold shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-1 block">
            Go to Dashboard
          </Link>
          <Link href="/upload" className="px-8 py-4 bg-white/10 hover:bg-white/20 transition-all rounded-full font-semibold border border-white/10 hover:border-white/20 block">
            Upload Dataset
          </Link>
        </div>
      </div>
      
      <div className="z-10 mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
        {[
          { title: 'Auto EDA', desc: 'Instant schema detection and data cleaning.' },
          { title: 'AI Analyst', desc: 'Ask questions in plain English, get actionable insights.' },
          { title: 'Forecasting', desc: 'Predict trends with enterprise-grade ML models.' }
        ].map((feature, i) => (
          <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors cursor-default">
            <h3 className="text-xl font-bold mb-2 text-blue-300">{feature.title}</h3>
            <p className="text-gray-400">{feature.desc}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
