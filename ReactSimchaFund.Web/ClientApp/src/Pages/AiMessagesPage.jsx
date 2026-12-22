import React from 'react';
import axios from 'axios';
import { BotMessageSquare, Coins, Gift, Send, Sparkles, UserRound, RotateCcw } from 'lucide-react';
import PageTitle from '../components/PageTitle';
import initials from '../utils/initials';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { money } from '../utils/formatters';

const AiMessagesPage = () => {
    const [contributors, setContributors] = React.useState([]);
    const [simchas, setSimchas] = React.useState([]);
    const [senderId, setSenderId] = React.useState('');
    const [message, setMessage] = React.useState('');
    const [messages, setMessages] = React.useState([]);
    const [sending, setSending] = React.useState(false);
    const [preview, setPreview] = React.useState(null);
    const [loadError, setLoadError] = React.useState('');
    const [loading, setLoading] = React.useState(true);
    const chatEnd = React.useRef(null);
    const sender = contributors.find(c => String(c.id) === senderId);

    React.useEffect(() => {
        Promise.all([axios.get('/api/contributors'), axios.get('/api/simchas')])
            .then(([people, events]) => {
                setContributors(people.data);
                setSimchas(events.data);
                if (people.data.length) setSenderId(String(people.data[0].id));
            }).catch(() => setLoadError('Could not load simulator data. Please refresh to try again.'))
            .finally(() => setLoading(false));
    }, []);

    React.useEffect(() => {
        if (messages.length || preview) chatEnd.current?.scrollIntoView({
            block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });
    }, [messages, sending, preview]);

    const sendMessage = async e => {
        e.preventDefault();
        if (!sender || !message.trim() || sending || preview) return;
        const text = message.trim();
        const senderName = sender.name;
        setSending(true);
        try {
            const response = await axios.post('/api/aimessages/parse', {
                contributorId: sender.id, phoneNumber: sender.phoneNumber, messageText: text
            });
            setPreview({ ...response.data, senderName, text });
            setMessage('');
        } catch (error) {
            const data = error.response?.data;
            setMessages(old => [...old, { senderName, text, reply: data?.message || (typeof data === 'string' ? data : 'Could not process the message.'), failed: true }]);
        } finally {
            setSending(false);
        }
    };

    const resolvePreview = async confirm => {
        if (!preview || sending) return;
        const current = preview;
        setSending(true);
        try {
            const response = await axios.post('/api/aimessages/' + (confirm ? 'confirm/' : 'cancel/') + current.token);
            setMessages(old => [...old, { senderName: current.senderName, text: current.text,
                reply: confirm ? response.data.message : 'Action canceled. Nothing was recorded.' }]);
            if (confirm) {
                const refreshed = await axios.get('/api/contributors').catch(() => null);
                if (refreshed) setContributors(refreshed.data);
            }
        } catch (error) {
            const data = error.response?.data;
            setMessages(old => [...old, { senderName: current.senderName, text: current.text, failed: true,
                reply: data?.message || 'Could not confirm the action. Check account history before retrying.' }]);
        } finally {
            setPreview(null);
            setSending(false);
        }
    };

    return (
        <div className="flow ai-studio">
            <PageTitle eyebrow="AI workspace" title="Message simulator">
                <p>Explore how incoming messages become account activity.</p>
            </PageTitle>
            <section className="ai-layout">
                <div className="phone-shell">
                    <div className="phone-header">
                        <div className="phone-avatar"><BotMessageSquare size={23} /></div>
                        <div><strong>Simcha Fund AI</strong><span>WhatsApp-style simulator</span></div>
                        <button className="chat-reset" type="button" disabled={sending || !messages.length} onClick={() => setMessages([])} title="Clear chat display" aria-label="Clear chat display"><RotateCcw size={17} /></button>
                    </div>
                    <div className="chat-window" aria-live="polite">
                        <div className="chat-bubble system"><Sparkles size={15} /> Start a test conversation</div>
                        {!messages.length && <p className="chat-hint">Choose a sender and write a message below, or try a sample.</p>}
                        {messages.map((item, index) => (
                            <React.Fragment key={index}>
                                <div className="chat-bubble outgoing"><small>{item.senderName}</small>{item.text}</div>
                                <div className={'chat-bubble incoming' + (item.failed ? ' failed' : '')}><small>Simcha Fund AI</small>{item.reply}</div>
                            </React.Fragment>
                        ))}
                        {sending && <div className="chat-bubble incoming">Processing message…</div>}
                        {preview && <div className="chat-bubble outgoing"><small>{preview.senderName}</small>{preview.text}</div>}
                        {preview && <div className="ai-preview" role="region" aria-label="Review account action">
                            <strong>Review {preview.intent}</strong>
                            <p>{preview.contributorName} · {money(preview.amount)}</p>
                            {preview.intent === 'contribution' && <p>Simcha · {preview.simchaName}</p>}
                            <div className="preview-actions">
                                <button disabled={sending} onClick={() => resolvePreview(true)}>Confirm</button>
                                <button disabled={sending} className="button muted" onClick={() => resolvePreview(false)}>Cancel</button>
                            </div>
                        </div>}
                        <div ref={chatEnd} />
                    </div>
                    <form onSubmit={sendMessage} className="chat-composer">
                        <textarea aria-label="Message" value={message} onChange={e => setMessage(e.target.value)} placeholder="Type a message…" maxLength={2000} />
                        <button disabled={sending || !!preview || !sender || !message.trim()} title="Send message" aria-label="Send message"><Send size={19} /></button>
                    </form>
                </div>
                <aside className="message-panel">
                    <div className="section-label"><UserRound size={18} /><strong>Test sender</strong></div>
                    {loading && <LoadingSkeleton rows={2} />}
                    <label className="field"><span>Contributor</span>
                        <select value={senderId} disabled={sending || !!preview} onChange={e => setSenderId(e.target.value)}>
                            {!contributors.length && <option value="">No contributors available</option>}
                            {contributors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </label>
                    {sender && <div className="sender-card">
                        <div className="avatar">{initials(sender.name)}</div>
                        <strong>{sender.name}</strong><span>{sender.phoneNumber || 'No phone on file'}</span>
                        <p>Balance · {money(sender.balance)}</p>
                    </div>}
                    <div className="section-label"><Sparkles size={18} /><strong>Quick examples</strong></div>
                    <button type="button" className="sample-button" onClick={() => setMessage('Please deposit $50 into my account')}><Coins size={17} /> Deposit $50</button>
                    <button type="button" className="sample-button" disabled={!simchas.length} onClick={() => setMessage('Please put me in for ' + simchas[0].name + ' for $10')}><Gift size={17} /> Simcha contribution</button>
                    <p className="panel-hint">Samples fill the composer. Review and confirm a parsed action to record it.</p>
                    {loadError && <p className="form-error" role="alert">{loadError}</p>}
                </aside>
            </section>
        </div>
    );
};

export default AiMessagesPage;
