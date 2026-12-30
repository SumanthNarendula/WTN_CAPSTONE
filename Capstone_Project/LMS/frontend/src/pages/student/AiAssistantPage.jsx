import React, { useEffect, useState, useRef } from 'react';
import { Sparkles, Send, Plus, MessageSquare, Info } from 'lucide-react';
import api, { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { PageHeader, Badge } from '../../components/common/UI';

export default function AiAssistantPage() {
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);
  const bottomRef = useRef(null);
  const toast = useToast();

  useEffect(() => {
    api.get('/ai/status').then((r) => setAiStatus(r.data.data)).catch(() => {});
    api.get('/ai/chat/sessions').then((r) => setSessions(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadSession = async (id) => {
    setActiveSessionId(id);
    try {
      const res = await api.get(`/ai/chat/sessions/${id}`);
      setMessages(res.data.data.messages || []);
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    setInput('');
    setMessages((prev) => [...prev, { id: `tmp-${Date.now()}`, role: 'USER', content: text }]);
    setSending(true);
    try {
      const res = await api.post('/ai/chat', { sessionId: activeSessionId, message: text });
      const reply = res.data.data;
      if (!activeSessionId) {
        setActiveSessionId(reply.sessionId);
        api.get('/ai/chat/sessions').then((r) => setSessions(r.data.data || [])).catch(() => {});
      }
      setMessages((prev) => [...prev, reply]);
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="AI Learning Assistant"
        subtitle="Grounded in authorized course materials, your private notes, and LearnSphere platform documentation."
        action={
          aiStatus && (
            <Badge tone={aiStatus.aiConfigured ? 'emerald' : 'amber'}>
              {aiStatus.aiConfigured ? 'Live LLM Connected' : 'Local RAG Fallback Mode'}
            </Badge>
          )
        }
      />

      <div className="grid gap-4 lg:grid-cols-4 h-[calc(100vh-230px)] min-h-[500px]">
        <div className="ls-card flex flex-col p-3 lg:col-span-1 overflow-hidden">
          <button
            onClick={() => { setActiveSessionId(null); setMessages([]); }}
            className="ls-btn-primary mb-3 w-full py-2 text-xs"
          >
            <Plus className="h-4 w-4" /> New Conversation
          </button>
          <div className="flex-1 space-y-1 overflow-y-auto">
            {sessions.length === 0 ? (
              <p className="p-3 text-center text-xs text-slate-500">No conversations yet.</p>
            ) : (
              sessions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => loadSession(s.id)}
                  className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                    activeSessionId === s.id
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{s.title}</span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="ls-card flex flex-col lg:col-span-3 overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.length === 0 && (
              <div className="py-16 text-center">
                <Sparkles className="mx-auto mb-3 h-10 w-10 text-brand-500" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">How can I help you learn today?</h3>
                <p className="mt-1 text-sm text-slate-500">Ask about courses, exams, accessibility mode, programming concepts, or your uploaded notes.</p>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'USER' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'USER'
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                  }`}
                >
                  {m.content}
                  {m.sources?.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1 border-t border-slate-200/70 pt-2 dark:border-slate-700">
                      {m.sources.map((src, i) => (
                        <span key={i} className="rounded bg-white/80 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                          {src}
                        </span>
                      ))}
                    </div>
                  )}
                  {m.flaggedIncomplete && (
                    <p className="mt-2 flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-300">
                      <Info className="h-3.5 w-3.5" /> Verify important details against your course material.
                    </p>
                  )}
                </div>
              </div>
            ))}
            {sending && (
              <div className="text-xs italic text-slate-400">Thinking and retrieving authorized context...</div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-100 p-3 dark:border-slate-800">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              className="ls-input flex-1"
            />
            <button type="submit" disabled={sending || !input.trim()} className="ls-btn-primary">
              <Send className="h-4 w-4" /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
