import React, { useState, useRef, useEffect } from 'react';
import Groq from 'groq-sdk';
import OpenAI from 'openai';
import { HfInference } from '@huggingface/inference';
import { 
  Send, Bot, User, Trash2, Settings, 
  MessageSquare, ChevronRight, LayoutDashboard,
  Cpu, Zap, Sparkles, Globe, Search, PlusCircle,
  Command, ChevronDown, Image as ImageIcon, Loader2,
  Wind, Mic, MicOff, Volume2, VolumeX, FileText, X,
  BarChart3, PieChart, LineChart as LineIcon, Play,
  Infinity as AuraIcon, Code2, Palette, Sun, Moon,
  Activity, Clock, Layers
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, BarChart, Bar, AreaChart, Area,
  ComposedChart, Cell
} from 'recharts';

// API Keys
const KEYS = {
  GROQ: import.meta.env.VITE_GROQ_API_KEY,
  OPENAI: import.meta.env.VITE_OPENAI_API_KEY,
  DEEPSEEK: import.meta.env.VITE_DEEPSEEK_API_KEY,
  TAVILY: import.meta.env.VITE_TAVILY_API_KEY,
  HF: import.meta.env.VITE_HF_API_KEY,
};

const PERSONAS = [
  { id: 'standard', name: 'Standard', icon: <AuraIcon size={16} />, prompt: "You are Aura, an elite AI assistant. Clean, professional, and insightful." },
  { id: 'quant', name: 'Quant Specialist', icon: <BarChart3 size={16} />, prompt: "You are Aura Quant. Focus on mathematical models, trading strategies, and technical indicators." },
  { id: 'dev', name: 'Expert Developer', icon: <Code2 size={16} />, prompt: "You are Aura Dev. Focus on high-performance code and architecture." },
  { id: 'creative', name: 'Creative Muse', icon: <Palette size={16} />, prompt: "You are Aura Creative. Focus on storytelling and art." },
];

const MODELS = [
  { id: 'llama-3.1-8b-instant', name: 'Llama 3.1', label: 'Fast', provider: 'GROQ', icon: <Zap size={14} /> },
  { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3', label: 'Pro', provider: 'GROQ', icon: <Cpu size={14} /> },
  { id: 'gpt-4o', name: 'GPT-4o', label: 'Pro+', provider: 'OPENAI', icon: <Sparkles size={14} /> },
  { id: 'deepseek-chat', name: 'DeepSeek V3', label: 'New', provider: 'DEEPSEEK', icon: <Globe size={14} /> },
];

const ChartContainer = ({ data }) => {
  if (!data || data.length === 0) return null;
  
  // Identify time-based keys for XAxis
  const timeKeys = ['name', 'date', 'Date', 'timestamp', 'time', 'Time', 'label', 'Label', 'day', 'Day'];
  const xAxisKey = Object.keys(data[0]).find(k => timeKeys.includes(k)) || 'name';

  // Force parse numeric values and identify keys
  const processedData = data.map(item => {
    const newItem = { ...item };
    Object.keys(item).forEach(key => {
      if (!timeKeys.includes(key) && !isNaN(parseFloat(item[key]))) {
        newItem[key] = parseFloat(item[key]);
      }
    });
    return newItem;
  });

  // Filter keys for plotting as values
  const keys = Object.keys(processedData[0]).filter(k => 
    !timeKeys.includes(k) && typeof processedData[0][k] === 'number'
  );

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  // Detect if Candlestick OHLC data is available
  const hasOHLC = ['open', 'high', 'low', 'close'].every(k => 
    keys.map(key => key.toLowerCase()).includes(k)
  );

  // For Candlestick, identify the exact keys even if case-mismatched
  const ohlcKeys = hasOHLC ? {
    open: keys.find(k => k.toLowerCase() === 'open'),
    high: keys.find(k => k.toLowerCase() === 'high'),
    low: keys.find(k => k.toLowerCase() === 'low'),
    close: keys.find(k => k.toLowerCase() === 'close')
  } : null;

  return (
    <div className="aura-chart-card">
      <div className="chart-header">
        <Activity size={14} /> 
        <span>{hasOHLC ? 'Advanced OHLC Terminal' : 'Dynamic Quantitative Analysis'}</span>
      </div>
      <div style={{ width: '100%', height: 350 }}>
        <ResponsiveContainer>
          {hasOHLC ? (
            <ComposedChart data={processedData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--aura-border)" vertical={false} />
              <XAxis dataKey={xAxisKey} stroke="var(--aura-text-muted)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis domain={['auto', 'auto']} stroke="var(--aura-text-muted)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ background: 'var(--aura-sidebar)', border: '1px solid var(--aura-border)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}
                itemStyle={{ fontSize: '12px', fontWeight: '600' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Bar dataKey={ohlcKeys.close} fill="#8884d8">
                {processedData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry[ohlcKeys.close] > entry[ohlcKeys.open] ? "#10b981" : "#ef4444"} />
                ))}
              </Bar>
              <Line type="monotone" dataKey={ohlcKeys.high} stroke="var(--aura-text-muted)" strokeDasharray="3 3" dot={false} />
              <Line type="monotone" dataKey={ohlcKeys.low} stroke="var(--aura-text-muted)" strokeDasharray="3 3" dot={false} />
            </ComposedChart>
          ) : (
            <AreaChart data={processedData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                {keys.map((key, i) => (
                  <linearGradient key={`grad-${key}`} id={`color-${key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors[i % colors.length]} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={colors[i % colors.length]} stopOpacity={0}/>
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--aura-border)" vertical={false} />
              <XAxis dataKey={xAxisKey} stroke="var(--aura-text-muted)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis domain={['auto', 'auto']} stroke="var(--aura-text-muted)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ background: 'var(--aura-sidebar)', border: '1px solid var(--aura-border)', borderRadius: '12px', backdropFilter: 'blur(10px)' }}
                itemStyle={{ fontSize: '12px', fontWeight: '600' }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              {keys.map((key, i) => (
                <Area 
                  key={key} 
                  type="monotone" 
                  dataKey={key} 
                  stroke={colors[i % colors.length]} 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill={`url(#color-${key})`} 
                  animationDuration={1500}
                />
              ))}
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('aura_theme') || 'dark');
  const [threads, setThreads] = useState(() => JSON.parse(localStorage.getItem('aura_threads')) || [{ id: '1', title: 'Aura Knowledge Base', messages: [] }]);
  const [activeThreadId, setActiveThreadId] = useState(() => localStorage.getItem('aura_active_thread') || '1');
  
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState(''); 
  const [streamingContent, setStreamingContent] = useState('');
  const [selectedModel, setSelectedModel] = useState(MODELS[0]);
  const [persona, setPersona] = useState(PERSONAS[0]);
  const [isModelSelectorOpen, setIsModelSelectorOpen] = useState(false);
  
  const [imageProvider, setImageProvider] = useState('openai');
  const [useSearch, setUseSearch] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [shouldSpeak, setShouldSpeak] = useState(false);
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  const [attachedFile, setAttachedFile] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const activeThread = threads.find(t => t.id === activeThreadId) || threads[0];

  const clients = {
    GROQ: new Groq({ apiKey: KEYS.GROQ, dangerouslyAllowBrowser: true }),
    OPENAI: new OpenAI({ apiKey: KEYS.OPENAI, dangerouslyAllowBrowser: true }),
    DEEPSEEK: new OpenAI({ apiKey: KEYS.DEEPSEEK, baseURL: 'https://api.deepseek.com', dangerouslyAllowBrowser: true }),
    HF: new HfInference(KEYS.HF),
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('aura_theme', theme);
  }, [theme]);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => { localStorage.setItem('aura_threads', JSON.stringify(threads)); }, [threads]);
  useEffect(() => { 
    localStorage.setItem('aura_active_thread', activeThreadId);
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThreadId, streamingContent, status]);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    if (file.type.startsWith('image/')) {
        reader.onload = (ev) => setAttachedFile({ name: file.name, content: ev.target.result, type: 'image' });
        reader.readAsDataURL(file);
    } else {
        reader.onload = (ev) => setAttachedFile({ name: file.name, content: ev.target.result, type: 'text' });
        reader.readAsText(file);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = { role: 'user', content: input, attachment: attachedFile };
    setThreads(prev => prev.map(t => t.id === activeThreadId ? { ...t, messages: [...t.messages, userMsg], title: t.title === 'Aura Knowledge Base' ? input.slice(0, 30) + '...' : t.title } : t));

    const currentInput = input;
    const currentAttachment = attachedFile;
    setInput('');
    setAttachedFile(null);
    setIsLoading(true);

    try {
      if (currentInput.startsWith('/imagine')) {
        const p = currentInput.replace('/imagine', '').trim();
        setStatus('Generating...');
        let url;
        if (imageProvider === 'openai') {
            const res = await clients.OPENAI.images.generate({ model: "dall-e-3", prompt: p });
            url = res.data[0].url;
        } else {
            const blob = await clients.HF.textToImage({ model: 'stabilityai/stable-diffusion-xl-base-1.0', inputs: p });
            url = URL.createObjectURL(blob);
        }
        setThreads(prev => prev.map(t => t.id === activeThreadId ? { ...t, messages: [...t.messages, { role: 'assistant', content: `![Art](${url})` }] } : t));
        return;
      }

      let searchData = "";
      if (useSearch) {
        setStatus('Searching...');
        const res = await fetch('https://api.tavily.com/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ api_key: KEYS.TAVILY, query: currentInput, max_results: 3 }) });
        searchData = (await res.json()).results.map(r => `[${r.title}](${r.url}): ${r.content}`).join('\n\n');
      }

      setStatus('Thinking...');
      const stream = await clients[selectedModel.provider].chat.completions.create({
        messages: [{ role: 'system', content: persona.prompt }, ...(searchData ? [{ role: 'system', content: `Knowledge: ${searchData}` }] : []), ...activeThread.messages.map(m => ({ role: m.role, content: m.content })), { role: 'user', content: currentAttachment?.type === 'text' ? `File: ${currentAttachment.name}\n${currentAttachment.content}\n\n${currentInput}` : currentInput }],
        model: selectedModel.id,
        stream: true,
      });

      setStatus('');
      let full = '';
      for await (const chunk of stream) {
        full += chunk.choices[0]?.delta?.content || '';
        setStreamingContent(full);
      }
      setThreads(prev => prev.map(t => t.id === activeThreadId ? { ...t, messages: [...t.messages, { role: 'assistant', content: full }] } : t));
    } catch (err) {
      setThreads(prev => prev.map(t => t.id === activeThreadId ? { ...t, messages: [...t.messages, { role: 'assistant', content: `**Error:** ${err.message}` }] } : t));
    } finally {
      setIsLoading(false); setStatus(''); setStreamingContent('');
    }
  };

  return (
    <div className="aura-app" data-theme={theme}>
      <div className="supreme-bg" />
      <aside className={`aura-sidebar ${isSidebarOpen ? '' : 'collapsed'}`}>
        <div className="sidebar-top">
          <div className="logo-brand"><Sparkles className={`logo-glow ${isLoading ? 'pumping' : ''}`} size={24} /><span>Aura</span></div>
          <button className="new-thread-btn" onClick={() => { const id = Date.now().toString(); setThreads([{ id, title: 'Aura Knowledge Base', messages: [] }, ...threads]); setActiveThreadId(id); }}><PlusCircle size={20} /><span>New Thread</span></button>
        </div>
        <div className="thread-history">
          <div className="threads-list">
            {threads.map(t => (
              <div key={t.id} className={`thread-item ${t.id === activeThreadId ? 'active' : ''}`} onClick={() => setActiveThreadId(t.id)}>
                <MessageSquare size={16} /> <span className="thread-title">{t.title}</span>
                <Trash2 size={12} className="delete-btn" onClick={(e) => { e.stopPropagation(); setThreads(threads.filter(x => x.id !== t.id)); }} />
              </div>
            ))}
          </div>
        </div>
        <div className="sidebar-widgets">
           <div className="widget-item"><span>Engine</span><span className="widget-val">{selectedModel.name}</span></div>
           <div className="widget-item"><span>Threads</span><span className="widget-val">{threads.length}</span></div>
           <div className="widget-item"><span>System</span><span className="widget-val">{time}</span></div>
           <div className="widget-item"><span>Status</span><span className="widget-val">Ready</span></div>
        </div>
      </aside>

      <main className="aura-main">
        <header className="aura-header">
           <LayoutDashboard className="sidebar-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)} size={20} />
           <div className="persona-selector">
              {PERSONAS.map(p => <button key={p.id} className={`p-btn ${persona.id === p.id ? 'active' : ''}`} onClick={() => setPersona(p)} title={p.name}>{p.icon}</button>)}
           </div>
           <div className="header-right" style={{ display: 'flex', gap: '12px' }}>
              <button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
           </div>
        </header>

        <div className="aura-content">
          <AnimatePresence mode="wait">
            {activeThread.messages.length === 0 && !streamingContent && !status ? (
              <motion.div key="welcome" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="welcome-view">
                <h1>Aura {persona.id === 'quant' ? 'Quant Station' : (persona.id === 'dev' ? 'Dev Studio' : 'Mastery')}</h1>
                <div className="suggestions">
                  {persona.id === 'quant' ? (
                    <>
                      <button onClick={() => setInput('Simulate a 10-day stock price volatility trend as JSON')}>Volatility Trend</button>
                      <button onClick={() => setInput('Create a JSON comparison of 5 tech stocks')}>Stock Comparison</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => setInput('Market trends')}>Trends</button>
                      <button onClick={() => setInput('Neural code')}>Code</button>
                    </>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="chat-view">
                {activeThread.messages.map((msg, i) => (
                  <div key={i} className={`chat-row ${msg.role}`}>
                    <div className="chat-bubble">
                      <div className="chat-info">{msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}<span>{msg.role === 'user' ? 'You' : `Aura ${persona.name}`}</span></div>
                      <div className="chat-text">
                        {msg.attachment?.type === 'image' && <img src={msg.attachment.content} alt="Upload" className="chat-attachment" />}
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                        {msg.role === 'assistant' && msg.content.includes('[') && !msg.chartData && (
                            <button className="chart-btn" onClick={() => { try { const j = JSON.parse(msg.content.match(/\[.*\]/s)[0]); setThreads(prev => prev.map(t => t.id === activeThreadId ? { ...t, messages: t.messages.map((m, idx) => idx === i ? { ...m, chartData: j } : m) } : t)); } catch(e){} }}>Analyze Data</button>
                        )}
                        {msg.chartData && <ChartContainer data={msg.chartData} />}
                      </div>
                    </div>
                  </div>
                ))}
                {status && <div className="status-row"><Activity className="spinner-icon" size={16} /><span>{status}</span></div>}
                {streamingContent && (
                  <div className="chat-row assistant">
                    <div className="chat-bubble">
                      <div className="chat-info"><Bot size={14} /><span>Aura {persona.name}</span></div>
                      <div className="chat-text"><ReactMarkdown>{streamingContent}</ReactMarkdown><span className="streaming-cursor" /></div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </AnimatePresence>
        </div>

        <div className="aura-input-wrapper">
          <div className="aura-input-container">
            <div className="input-toolbar">
               <div className="tool-group">
                 <button className="model-toggle" onClick={() => setIsModelSelectorOpen(!isModelSelectorOpen)}>{selectedModel.icon} <span>{selectedModel.name}</span></button>
                 {isModelSelectorOpen && (
                   <div className="model-box">{MODELS.map(m => <button key={m.id} className="m-item" onClick={() => { setSelectedModel(m); setIsModelSelectorOpen(false); }}>{m.icon} <span>{m.name}</span></button>)}</div>
                 )}
                 <div className="divider" />
                 <button className={`tool-toggle ${useSearch ? 'active' : ''}`} onClick={() => setUseSearch(!useSearch)}><Globe size={14} /> <span>Search</span></button>
                 <button className={`tool-toggle ${imageProvider === 'hf' ? 'active' : ''}`} onClick={() => setImageProvider(imageProvider === 'hf' ? 'openai' : 'hf')}>{imageProvider === 'hf' ? <Wind size={14} /> : <ImageIcon size={14} />} <span>{imageProvider === 'hf' ? 'SDXL' : 'D3'}</span></button>
               </div>
            </div>
            
            <form className="aura-form" onSubmit={handleSend}>
              <textarea className="aura-textarea" placeholder={persona.id === 'quant' ? "E.g. 'Project a 5% monthly growth for BTC...'" : "Speak your mind..."} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend(e)} />
              
              <div className="aura-form-footer">
                <div className="f-left">
                    <button type="button" className="icon-btn" onClick={() => fileInputRef.current.click()}><PlusCircle size={20} /></button>
                    <input type="file" ref={fileInputRef} hidden onChange={handleFile} />
                    <button type="button" className={`icon-btn ${isListening ? 'listening' : ''}`} onClick={() => { const rec = new (window.SpeechRecognition || window.webkitSpeechRecognition)(); rec.onstart = () => setIsListening(true); rec.onend = () => setIsListening(false); rec.onresult = (ex) => setInput(ex.results[0][0].transcript); rec.start(); }}><Mic size={20} /></button>
                </div>
                <button type="submit" className={`send-btn ${input.trim() ? 'active' : ''}`} disabled={isLoading}><Send size={18} /></button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
