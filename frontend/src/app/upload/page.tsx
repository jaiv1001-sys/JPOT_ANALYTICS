import React from 'react';
import UploadDataset from '@/components/UploadDataset';
import Link from 'next/link';

export default function UploadPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-br from-gray-900 to-black text-white relative overflow-hidden">
      {/* Abstract background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-dark/20 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-900/20 blur-[120px]"></div>
      </div>

      <div className="z-10 w-full max-w-4xl relative">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors">
            &larr; Back to Home
          </Link>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
            Data Ingestion
          </h1>
        </div>
        
        <UploadDataset />
      </div>
    </main>
  );
}
