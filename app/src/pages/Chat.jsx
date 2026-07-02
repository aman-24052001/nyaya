import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import TopBar from '../components/shell/TopBar';
import { DOMAINS } from '../data/mockData';
import { api } from '../lib/api';
import './pages.css';

function replyFor(classification, domainInfo) {
  const { domain, emergency, helplines } = classification;
  if (emergency) {
    const numbers = helplines.map(h => `${h.name}: ${h.number}`).join(' · ');
    return {
      role: 'assistant',
      text: `Before anything else: if you are in immediate danger, call now — ${numbers}, both 24×7. When you are safe, I can help you draft a Domestic Incident Report under the PWDV Act, 2005, and locate your nearest Protection Officer.`,
      domain,
      emergency: true,
    };
  }
  if (domain && domainInfo) {
    return {
      role: 'assistant',
      text: `This sounds like a ${domainInfo.label.toLowerCase()} matter, likely under the ${domainInfo.statute}. I can draft a notice for this — want me to start, or is there more detail to add first?`,
      domain,
    };
  }
  return {
    role: 'assistant',
    text: "I need a bit more to classify this correctly — could you say what kind of relationship or institution is involved (a landlord, a company, an employer, the police)?",
  };
}

export default function Chat() {
  const location = useLocation();
  const navigate = useNavigate();
  const preset = location.state?.presetIntent;
  const scrollRef = useRef(null);

  const [messages, setMessages] = useState(() => {
    const opening = {
      role: 'assistant',
      text: "Tell me what happened, in your own words — dates, amounts, names if you have them. I'll figure out which kind of document fits.",
    };
    return [opening];
  });
  const [input, setInput] = useState('');
  const [classifiedDomain, setClassifiedDomain] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const classifyAndReply = async (text) => {
    setBusy(true);
    try {
      const classification = await api.classify(text);
      const confident = classification.confidence >= 0.4;
      const domainInfo = confident ? DOMAINS.find(d => d.id === classification.domain) : null;
      const reply = replyFor(
        { ...classification, domain: confident ? classification.domain : null },
        domainInfo
      );
      if (reply.domain) setClassifiedDomain(reply.domain);
      return reply;
    } catch {
      return { role: 'assistant', text: "Something went wrong reaching the classifier — mind trying again?" };
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (preset) {
      setMessages(prev => [...prev, { role: 'user', text: preset }]);
      classifyAndReply(preset).then(reply => setMessages(prev => [...prev, reply]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = async () => {
    if (!input.trim() || busy) return;
    const text = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text }]);
    const reply = await classifyAndReply(text);
    setMessages(prev => [...prev, reply]);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const domainInfo = classifiedDomain && DOMAINS.find(d => d.id === classifiedDomain);

  return (
    <>
      <TopBar eyebrow="§ New Matter" title="Describe your situation" />
      <div className="chat-page">
        <div className="chat-thread scroll-region" ref={scrollRef}>
          {messages.map((m, i) => (
            <div key={i} className={`chat-bubble chat-${m.role}`}>
              {m.text}
            </div>
          ))}
        </div>

        {classifiedDomain === 'dv' && (
          <div className="chat-emergency-bar">
            <strong>In danger right now?</strong>
            <div className="chat-emergency-actions">
              <a href="tel:112" className="chat-emergency-btn">Call 112</a>
              <a href="tel:181" className="chat-emergency-btn">Call 181 (Women Helpline)</a>
            </div>
          </div>
        )}

        {domainInfo && (
          <div className="chat-classify-bar">
            <div>
              <span className="chat-classify-label">Classified as</span>
              <strong>{domainInfo.label}</strong>
            </div>
            <button
              className="chat-classify-cta"
              onClick={() => navigate('/drafting', { state: { domain: classifiedDomain, transcript: messages } })}
            >
              Start drafting →
            </button>
          </div>
        )}

        <div className="chat-input-row">
          <textarea
            className="chat-input"
            placeholder="Describe what happened…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
            disabled={busy}
          />
          <button className="chat-send" onClick={handleSend} disabled={busy}>
            {busy ? '…' : 'Send'}
          </button>
        </div>
      </div>
    </>
  );
}
