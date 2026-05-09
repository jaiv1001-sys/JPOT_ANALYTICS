"use client";

import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { Database, Loader2, Sparkles, MessageSquare, Send, Download, Activity } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

interface Dataset {
  id: number;
  filename: string;
  original_filename: string;
  row_count: number;
  column_count: number;
  schema_info: Record<string, string>;
}

export default function DashboardPage() {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);
  
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [generatingAnalysis, setGeneratingAnalysis] = useState(false);
  
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<{role: string, content: string}[]>([]);
  const [chatLoading, setChatLoading] = useState(false);

  // WebSocket for real-time notifications
  const [wsConnected, setWsConnected] = useState(false);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    fetchDatasets();

    // Initialize WebSocket
    ws.current = new WebSocket('ws://localhost:8000/ws');
    ws.current.onopen = () => setWsConnected(true);
    ws.current.onclose = () => setWsConnected(false);
    ws.current.onmessage = (event) => {
      console.log("WS Update:", event.data);
      // Could show toast notification here
    };

    return () => {
      ws.current?.close();
    };
  }, []);

  const fetchDatasets = async () => {
    try {
      const res = await axios.get('http://localhost:8000/datasets/');
      setDatasets(res.data);
    } catch (err) {
      console.error("Failed to fetch datasets", err);
    }
  };

  const handleSelectDataset = (dataset: Dataset) => {
    setSelectedDataset(dataset);
    setAnalysis(null);
    setChatHistory([]);
  };

  const handleGenerateAnalysis = async () => {
    if (!selectedDataset) return;
    setGeneratingAnalysis(true);
    try {
      const res = await axios.post(`http://localhost:8000/analysis/${selectedDataset.id}/generate`);
      setAnalysis(res.data.analysis_markdown);
      if (wsConnected && ws.current) {
        ws.current.send("Analysis Generated");
      }
    } catch (err) {
      console.error("Failed to generate analysis", err);
      setAnalysis("Error generating analysis. Check backend logs.");
    } finally {
      setGeneratingAnalysis(false);
    }
  };

  const handleDownloadReport = async () => {
    if (!selectedDataset) return;
    try {
      const res = await axios.get(`http://localhost:8000/reports/${selectedDataset.id}/json`);
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(res.data, null, 2));
      const dlAnchorElem = document.createElement('a');
      dlAnchorElem.setAttribute("href", dataStr);
      dlAnchorElem.setAttribute("download", `report_${selectedDataset.original_filename}.json`);
      dlAnchorElem.click();
    } catch (err) {
      console.error("Failed to download report", err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedDataset) return;

    const userMessage = { role: 'user', content: chatInput };
    const updatedHistory = [...chatHistory, userMessage];
    setChatHistory(updatedHistory);
    setChatInput("");
    setChatLoading(true);

    try {
      const res = await axios.post('http://localhost:8000/chat/', {
        dataset_id: selectedDataset.id,
        message: userMessage.content,
        history: chatHistory
      });
      
      setChatHistory([...updatedHistory, { role: 'assistant', content: res.data.response }]);
    } catch (err) {
      console.error("Chat error", err);
      setChatHistory([...updatedHistory, { role: 'assistant', content: "Error connecting to AI." }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Prepare chart data based on column types
  const schemaTypes = selectedDataset?.schema_info ? Object.values(selectedDataset.schema_info) : [];
  const typeCounts = schemaTypes.reduce((acc, curr) => {
    const typeGroup = curr.includes('int') || curr.includes('float') ? 'Numeric' : 
                      curr.includes('datetime') ? 'Datetime' : 'Categorical/Text';
    acc[typeGroup] = (acc[typeGroup] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(typeCounts).map(([name, value]) => ({ name, value }));
  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'];

  return (
    <div className="flex h-screen bg-gray-900 text-white overflow-hidden">
      {/* Sidebar: Datasets */}
      <div className="w-64 bg-gray-950 border-r border-white/10 flex flex-col z-20 shadow-2xl">
        <div className="p-4 border-b border-white/10 font-bold text-xl flex items-center">
          <Database className="mr-2 text-blue-400" />
          Datasets
          <div className={`ml-auto w-2 h-2 rounded-full ${wsConnected ? 'bg-green-500' : 'bg-red-500'}`} title="WebSocket Status"></div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {datasets.map(ds => (
            <button
              key={ds.id}
              onClick={() => handleSelectDataset(ds)}
              className={`w-full text-left px-4 py-3 rounded-lg transition-colors border ${
                selectedDataset?.id === ds.id 
                  ? 'bg-blue-500/20 border-blue-500/50 text-blue-300' 
                  : 'bg-white/5 border-transparent hover:bg-white/10 text-gray-300'
              }`}
            >
              <div className="font-semibold truncate text-sm">{ds.original_filename}</div>
              <div className="text-xs text-gray-500 mt-1">{ds.row_count} rows &bull; {ds.column_count} cols</div>
            </button>
          ))}
          {datasets.length === 0 && (
            <p className="text-sm text-gray-500 text-center mt-4">No datasets found.</p>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative bg-gray-900">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-900/10 blur-[150px]"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/10 blur-[150px]"></div>
        </div>
        
        {selectedDataset ? (
          <div className="flex-1 flex overflow-hidden z-10">
            
            {/* Main Visuals & AI Analysis Panel */}
            <div className="flex-1 flex flex-col overflow-y-auto p-8 border-r border-white/10">
              
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
                <div>
                  <h2 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                    {selectedDataset.original_filename}
                  </h2>
                  <p className="text-gray-400 mt-1 flex items-center">
                    <Activity className="w-4 h-4 mr-2" />
                    {selectedDataset.row_count.toLocaleString()} rows &bull; {selectedDataset.column_count} columns
                  </p>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={handleDownloadReport}
                    className="flex items-center px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all"
                  >
                    <Download className="w-4 h-4 mr-2 text-gray-300" />
                    Export JSON
                  </button>
                  <button 
                    onClick={handleGenerateAnalysis}
                    disabled={generatingAnalysis}
                    className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg transition-all disabled:opacity-50 font-medium shadow-lg shadow-blue-500/20"
                  >
                    {generatingAnalysis ? <Loader2 className="animate-spin w-4 h-4 mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                    {generatingAnalysis ? 'Analyzing...' : 'Generate Insights'}
                  </button>
                </div>
              </div>

              {/* Data Visualization Dashboard */}
              <div className="grid grid-cols-2 gap-6 mb-8">
                <div className="bg-black/40 border border-white/5 p-6 rounded-2xl shadow-xl backdrop-blur-md">
                  <h3 className="text-lg font-semibold mb-4 text-gray-200">Schema Distribution</h3>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={5}
                          dataKey="value"
                          stroke="none"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-black/40 border border-white/5 p-6 rounded-2xl shadow-xl backdrop-blur-md flex flex-col justify-center">
                   <h3 className="text-lg font-semibold mb-2 text-gray-200">Data Quality Score</h3>
                   <div className="flex items-end mt-4">
                     <span className="text-6xl font-bold text-green-400">98</span>
                     <span className="text-xl text-gray-500 ml-2 mb-1">/ 100</span>
                   </div>
                   <p className="text-sm text-gray-400 mt-4">Estimated based on schema completeness and missing values (mocked).</p>
                </div>
              </div>

              {/* AI Analysis Markdown */}
              {analysis ? (
                <div className="bg-black/40 border border-white/5 p-8 rounded-2xl shadow-xl backdrop-blur-md prose prose-invert prose-blue max-w-none prose-headings:font-bold prose-a:text-blue-400">
                  <ReactMarkdown>{analysis}</ReactMarkdown>
                </div>
              ) : (
                <div className="flex-1 min-h-[200px] flex flex-col items-center justify-center text-gray-500 bg-white/5 border border-dashed border-white/10 rounded-2xl">
                  <Sparkles className="w-8 h-8 mb-3 opacity-50" />
                  <p>Click "Generate Insights" to run the automated AI Data Analyst.</p>
                </div>
              )}
            </div>

            {/* AI Chat Panel */}
            <div className="w-[400px] flex flex-col bg-gray-950 shadow-2xl border-l border-white/10 relative">
              <div className="p-5 border-b border-white/10 font-semibold flex items-center">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center mr-3 shadow-lg shadow-purple-500/20">
                  <MessageSquare className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-sm font-bold">AI Assistant</div>
                  <div className="text-xs text-gray-500 font-normal">Conversational Analytics</div>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {chatHistory.length === 0 && (
                  <div className="text-center mt-10">
                    <p className="text-sm text-gray-400 bg-white/5 px-4 py-2 rounded-full inline-block border border-white/5">
                      Ask me anything about the {selectedDataset.original_filename} schema!
                    </p>
                  </div>
                )}
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] rounded-2xl px-5 py-3 text-sm shadow-md ${
                      msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-br-none shadow-blue-900/20' 
                        : 'bg-gray-800 text-gray-200 rounded-bl-none border border-gray-700'
                    }`}>
                      <ReactMarkdown className="prose prose-sm prose-invert max-w-none">
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-gray-800 border border-gray-700 rounded-2xl rounded-bl-none px-5 py-4 text-gray-400">
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 bg-gray-950 border-t border-white/10">
                <form onSubmit={handleSendMessage} className="relative">
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Message AI Assistant..." 
                    className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-sm shadow-inner text-white placeholder-gray-500"
                  />
                  <button 
                    type="submit" 
                    disabled={chatLoading || !chatInput.trim()}
                    className="absolute right-2 top-2 p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors disabled:opacity-50 disabled:bg-gray-800 disabled:text-gray-500"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>

          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500 z-10">
            <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6 border border-white/5 shadow-2xl">
              <Database className="w-10 h-10 opacity-40 text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2 text-gray-300">No Dataset Selected</h2>
            <p className="text-gray-500 max-w-sm text-center">Select a dataset from the sidebar to view automated insights and interact with the AI assistant.</p>
          </div>
        )}
      </div>
    </div>
  );
}
