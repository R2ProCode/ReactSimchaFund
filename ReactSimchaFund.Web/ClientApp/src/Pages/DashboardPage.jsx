import React from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, CalendarDays, Gift, Users, WalletCards } from 'lucide-react';
import DashboardHero from '../components/DashboardHero';
import IconButton from '../components/IconButton';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { dateOnly, money } from '../utils/formatters';

const DashboardPage = () => {
    const [data, setData] = React.useState(null);
    const [error, setError] = React.useState('');
    React.useEffect(() => {
        axios.get('/api/dashboard').then(response => setData(response.data))
            .catch(() => setError('Could not load the dashboard. Please refresh to try again.'));
    }, []);

    return <div className="flow">
        <DashboardHero eyebrow="Community overview" title="Fund dashboard"
            description="A shared view of balances, upcoming celebrations, and recent activity."
            actions={<><IconButton to="/deposits/new" icon={WalletCards}>Record deposit</IconButton>
                <IconButton to="/simchas" icon={Gift}>View simchas</IconButton></>} />
        {error && <p className="form-error" role="alert">{error}</p>}
        {!data && !error && <div className="surface"><LoadingSkeleton /></div>}
        {data && <>
            <section className="metric-strip">
                <article><div className="metric-icon"><WalletCards size={20} /></div><span>Total held</span><strong>{money(data.totalBalance)}</strong></article>
                <article><div className="metric-icon"><Users size={20} /></div><span>Contributors</span><strong>{data.contributorCount}</strong></article>
                <article><div className="metric-icon warm"><Gift size={20} /></div><span>Total contributed</span><strong>{money(data.totalContributed)}</strong></article>
            </section>
            <div className="dashboard-panels">
                <section className="surface dashboard-panel">
                    <div className="section-heading"><div><p className="eyebrow">Celebrations</p><h3>Upcoming simchas</h3></div>
                        <Link to="/simchas" className="back-link">View all</Link></div>
                    {!data.upcoming.length && <p className="panel-hint">No upcoming simchas yet.</p>}
                    {data.upcoming.map(s => <Link key={s.id} className="dashboard-item" to={`/simchas/${s.id}/contributions`}>
                        <div className="metric-icon warm"><CalendarDays size={18} /></div>
                        <div><strong>{s.name}</strong><span>{dateOnly(s.simchaDate)}</span></div>
                    </Link>)}
                </section>
                <section className="surface dashboard-panel">
                    <div className="section-heading"><div><p className="eyebrow">Account activity</p><h3>Recent transactions</h3></div></div>
                    {!data.activity.length && <p className="panel-hint">No transactions yet.</p>}
                    {data.activity.map((a, index) => <Link key={index} className="dashboard-item" to={`/contributors/${a.contributorId}`}>
                        <div className="metric-icon">{a.type === 'deposit' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}</div>
                        <div><strong>{a.contributorName}</strong><span>{a.description} · {dateOnly(a.date)}</span></div>
                        <b className={a.amount < 0 ? 'amount out' : 'amount in'}>{money(a.amount)}</b>
                    </Link>)}
                </section>
            </div>
        </>}
    </div>;
};

export default DashboardPage;
