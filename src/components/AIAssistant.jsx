import { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Loader2, TrendingUp, AlertTriangle, Users, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { apiPost } from '../lib/api';

const SUGGESTIONS = [
  { icon: TrendingUp, text: 'What is the overall attendance rate?' },
  { icon: AlertTriangle, text: 'Show students with low attendance' },
  { icon: Users, text: 'Any proxy attempts detected?' },
  { icon: FileText, text: 'Generate an attendance report' },
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([{ role: 'assistant', text: 'Hi! I\u2019m your SmartAttend AI assistant. Ask me about attendance rates, proxy attempts, low-attendance students, or request a report.' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  const send = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput('');
    setMessages(m => [...m, { role: 'user', text: msg }]);
    setLoading(true);
    try {
      const res = await apiPost('/api/ai-assistant', { message: msg });
      setMessages(m => [...m, { role: 'assistant', text: res.reply, data: res.data, kind: res.kind }]);
    } catch (e) {
      setMessages(m => [...m, { role: 'assistant', text: `Sorry, I couldn't process that: ${e.message}` }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] max-w-3xl flex-col">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-600/30"><Sparkles size={22} className="text-white" /></div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">AI Attendance Assistant</h1>
          <p className="text-sm text-slate-500">Natural-language insights & report generation</p>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
        {messages.map((m, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : ''}`}>
            {m.role === 'assistant' && <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600"><Sparkles size={15} className="text-white" /></div>}
            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'}`}>
              <p className="whitespace-pre-line leading-relaxed">{m.text}</p>
              {m.data && <AssistantData data={m.data} kind={m.kind} />}
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600"><Sparkles size={15} className="text-white" /></div>
            <div className="rounded-2xl bg-slate-100 px-4 py-3 dark:bg-slate-800"><Loader2 size={16} className="animate-spin text-slate-400" /></div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {messages.length <= 1 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button key={s.text} onClick={() => send(s.text)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/40"><s.icon size={14} /> {s.text}</button>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about attendance, proxy attempts, reports…"
          className="flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-slate-400" />
        <button onClick={() => send()} disabled={loading} className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white transition-colors hover:bg-indigo-500 disabled:opacity-50"><Send size={16} /></button>
      </div>
    </div>
  );
}

function AssistantData({ data, kind }) {
  if (!data || kind === 'text' || kind === 'stat' || kind === 'report') {
    if (kind === 'stat' && data) return (
      <div className="mt-3 flex gap-4 rounded-xl bg-white/50 p-3 dark:bg-slate-900/40">
        <div><p className="text-2xl font-bold text-indigo-500">{data.rate}%</p><p className="text-[11px] text-slate-400">Attendance Rate</p></div>
        <div><p className="text-2xl font-bold text-slate-700 dark:text-slate-200">{data.present}/{data.total}</p><p className="text-[11px] text-slate-400">Present / Total</p></div>
      </div>
    );
    return null;
  }
  const rows = Array.isArray(data) ? data : [];
  if (!rows.length) return null;
  const keys = Object.keys(rows[0]).slice(0, 4);
  return (
    <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
      <table className="w-full text-xs">
        <thead className="bg-slate-50 dark:bg-slate-800"><tr>{keys.map(k => <th key={k} className="px-2.5 py-1.5 text-left font-semibold text-slate-500">{k}</th>)}</tr></thead>
        <tbody>{rows.slice(0, 6).map((r, i) => (<tr key={i} className="border-t border-slate-100 dark:border-slate-800">{keys.map(k => <td key={k} className="px-2.5 py-1.5 text-slate-600 dark:text-slate-300">{String(r[k] ?? '')}</td>)}</tr>))}</tbody>
      </table>
    </div>
  );
}
