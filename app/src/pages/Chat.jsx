import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import TopBar from '../components/shell/TopBar';
import { DOMAINS } from '../data/mockData';
import './pages.css';

function classify(text) {
  const t = text.toLowerCase();
  if (/deposit|landlord|rent|tenan/.test(t)) return 'tenancy';
  if (/challan|fine|traffic|vehicle|number.?plate/.test(t)) return 'challan';
  if (/insur|policy|premium|ombudsman/.test(t)) return 'insurance';
  if (/refund|defect|product|order|warranty/.test(t)) return 'consumer';
  if (/fired|terminat|salary|wage|gratuity|employer/.test(t)) return 'employment';
  if (/\bfir\b|police complaint|crime|theft|stolen/.test(t)) return 'fir';
  if (/domestic|abuse|violence/.test(t)) return 'dv';
  if (/divorce|custody|marriage/.test(t)) return 'family';
  return null;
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
    return preset
      ? [opening, { role: 'user', text: preset }, replyFor(preset)]
      : [opening];
  });
  const [input, setInput] = useState('');
  const [classifiedDomain, setClassifiedDomain] = useState(() => preset ? classify(preset) : null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  function replyFor(text) {
    const domain = classify(text);
    const domainInfo = DOMAINS.find(d => d.id === domain);
    if (domain === 'dv') {
      return {
        role: 'assistant',
        text: 'Before anything else: if you are in immediate danger, call 112 (emergency) or 181 (Women Helpline) — both are 24×7. When you are safe, I can help you draft a Domestic Incident Report under the PWDV Act, 2005, and locate your nearest Protection Officer.',
        domain,
        emergency: true,
      };
    }
    if (domain) {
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

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', text: input };
    const reply = replyFor(input);
    if (reply.domain) setClassifiedDomain(reply.domain);
    setMessages(prev => [...prev, userMsg, reply]);
    setInput('');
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
          />
          <button className="chat-send" onClick={handleSend}>Send</button>
        </div>
      </div>
    </>
  );
}
