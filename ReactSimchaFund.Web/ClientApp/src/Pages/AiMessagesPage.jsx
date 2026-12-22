import React from 'react';
import axios from 'axios';
import { BotMessageSquare, Send, Smartphone } from 'lucide-react';
import PageTitle from '../components/PageTitle';

const AiMessagesPage = () => {
    const [contributors, setContributors] = React.useState([]);
    const [selectedContributorId, setSelectedContributorId] = React.useState('');
    const [message, setMessage] = React.useState('Please put me in for the Goldberg Kiddush for $10');
    const [status, setStatus] = React.useState('');
    const [sentMessages, setSentMessages] = React.useState([]);

    React.useEffect(() => {
        axios.get('/api/contributors').then(response => {
            setContributors(response.data);
            if (response.data.length > 0) {
                setSelectedContributorId(response.data[0].id.toString());
            }
        });
    }, []);

    const selectedContributor = contributors.find(c => c.id.toString() === selectedContributorId);

    const sendMessage = (e) => {
        e.preventDefault();

        if (!selectedContributor || !message.trim()) {
            return;
        }

        axios.post('/api/aimessages/parse', {
            contributorId: selectedContributor.id,
            phoneNumber: selectedContributor.phoneNumber,
            messageText: message
        }).then(response => {
            setSentMessages([
                ...sentMessages,
                {
                    id: Date.now(),
                    contributorName: selectedContributor.name,
                    phoneNumber: selectedContributor.phoneNumber,
                    messageText: message,
                    responseText: response.data.message
                }
            ]);
            setStatus('Message processed.');
            setMessage('');
        }).catch(error => {
            const data = error.response?.data;
            setStatus(data?.message || (typeof data === 'string' ? data : 'Could not send message.'));
        });
    };

    return (
        <div className="flow">
            <PageTitle eyebrow="AI intake" title="Message Simulator">
                <p>Send a contributor message to the AI parser to record a deposit or contribution.</p>
            </PageTitle>

            <section className="ai-layout">
                <div className="phone-shell">
                    <div className="phone-header">
                        <div className="phone-avatar">
                            <BotMessageSquare size={21} />
                        </div>
                        <div>
                            <strong>Simcha Fund AI</strong>
                            <span>WhatsApp-style simulator</span>
                        </div>
                    </div>

                    <div className="chat-window">
                        <div className="chat-bubble system">
                            Send a sample text from a contributor. Include a dollar amount and the full simcha name for contributions.
                        </div>
                        {sentMessages.map(item => (
                            <React.Fragment key={item.id}>
                                <div className="chat-bubble outgoing">
                                    <small>{item.contributorName} · {item.phoneNumber || 'No phone'}</small>
                                    {item.messageText}
                                </div>
                                <div className="chat-bubble incoming">
                                    {item.responseText}
                                </div>
                            </React.Fragment>
                        ))}
                    </div>

                    <form onSubmit={sendMessage} className="chat-composer">
                        <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Type a message..." />
                        <button title="Send message">
                            <Send size={19} />
                        </button>
                    </form>
                </div>

                <aside className="message-panel">
                    <div className="section-label">
                        <Smartphone size={18} />
                        <strong>Sender</strong>
                    </div>
                    <label className="field">
                        <span>Contributor phone number</span>
                        <select value={selectedContributorId} onChange={e => setSelectedContributorId(e.target.value)}>
                            {contributors.map(c => (
                                <option key={c.id} value={c.id}>
                                    {c.name} - {c.phoneNumber || 'No phone'}
                                </option>
                            ))}
                        </select>
                    </label>

                    {selectedContributor && (
                        <div className="sender-card">
                            <span>Selected contributor</span>
                            <strong>{selectedContributor.name}</strong>
                            <p>{selectedContributor.phoneNumber || 'No phone number on file'}</p>
                        </div>
                    )}

                    <div className="placeholder-card">
                        <span>Backend status</span>
                        <strong>Ollama parser</strong>
                        <p>Recognized messages update the contributor account. Configure the Ollama course key on the server first.</p>
                    </div>

                    {status && <p className="message">{status}</p>}
                </aside>
            </section>
        </div>
    );
};

export default AiMessagesPage;
