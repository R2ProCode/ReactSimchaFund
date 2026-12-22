import React from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { CalendarDays, ClipboardList, Gift, WalletCards, CalendarCheck } from 'lucide-react';
import IconButton from '../components/IconButton';
import DashboardHero from '../components/DashboardHero';
import { dateOnly, money } from '../utils/formatters';
import LoadingSkeleton from '../components/LoadingSkeleton';

const SimchasPage = () => {
    const [simchas, setSimchas] = React.useState([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState('');

    React.useEffect(() => {
        axios.get('/api/simchas').then(response => setSimchas(response.data))
            .catch(() => setError('Could not load simchas.')).finally(() => setLoading(false));
    }, []);

    const totalPledged = simchas.reduce((sum, s) => sum + s.totalContributed, 0);
    const activeCount = simchas.filter(s => s.totalContributed < s.totalGiftCost).length;

    return (
        <div className="flow">
            <DashboardHero
                eyebrow="Community occasions"
                title="Simchas"
                description="Celebrate occasions and track gifts from the community."
                actions={<IconButton to="/simchas/new" icon={Gift}>Add Simcha</IconButton>}
            />

            <section className="metric-strip">
                <article>
                    <div className="metric-icon"><WalletCards size={20} /></div>
                    <span>Total pledged</span>
                    <strong>{money(totalPledged)}</strong>
                </article>
                <article>
                    <div className="metric-icon"><Gift size={20} /></div>
                    <span>Simchas</span>
                    <strong>{simchas.length}</strong>
                </article>
                <article>
                    <div className="metric-icon warm"><CalendarCheck size={20} /></div>
                    <span>Still open</span>
                    <strong>{activeCount}</strong>
                </article>
            </section>

            <div className="section-heading"><div><p className="eyebrow">Occasion tracker</p><h3>All simchas</h3></div><span>{simchas.length} occasions</span></div>
            <section className="simcha-list">
                {loading && <div className="surface"><LoadingSkeleton /></div>}
                {error && <p className="form-error" role="alert">{error}</p>}
                {simchas.map(s => {
                    const percent = s.totalGiftCost > 0 ? Math.min((s.totalContributed / s.totalGiftCost) * 100, 100) : 0;

                    return (
                        <article className="simcha-card" key={s.id}>
                            <div className="date-tile">
                                <CalendarDays size={20} />
                                <span>{dateOnly(s.simchaDate)}</span>
                            </div>
                            <div className="simcha-content">
                                <h3>{s.name}</h3>
                                <p>{s.giftDescription || 'No gift selected yet'}</p>
                                <div className="progress-track">
                                    <div style={{ width: `${percent}%` }}></div>
                                </div>
                            </div>
                            <div className="simcha-money">
                                <span>{s.contributorCount} contributors</span>
                                <strong>{money(s.totalContributed)} / {money(s.totalGiftCost)}</strong>
                                <Link className="button muted" to={`/simchas/${s.id}/contributions`}>
                                    <ClipboardList size={18} />
                                    Contributions
                                </Link>
                            </div>
                        </article>
                    );
                })}
            </section>
        </div>
    );
};

export default SimchasPage;
