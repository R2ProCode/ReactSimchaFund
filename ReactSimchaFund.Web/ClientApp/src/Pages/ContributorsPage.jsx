import React from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { ClipboardList, Search, UserPlus, WalletCards, Users, CircleAlert, Pencil } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import IconButton from '../components/IconButton';
import DashboardHero from '../components/DashboardHero';
import { money } from '../utils/formatters';
import initials from '../utils/initials';
import LoadingSkeleton from '../components/LoadingSkeleton';

const ContributorsPage = () => {
    const [contributors, setContributors] = React.useState([]);
    const [search, setSearch] = React.useState('');
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState('');

    React.useEffect(() => {
        axios.get('/api/contributors').then(response => setContributors(response.data))
            .catch(() => setError('Could not load contributors.')).finally(() => setLoading(false));
    }, []);

    const filteredContributors = contributors.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase())
        || (c.phoneNumber || '').toLowerCase().includes(search.toLowerCase()));

    const totalHeld = contributors.reduce((sum, c) => sum + c.balance, 0);
    const lowBalanceCount = contributors.filter(c => c.balance < 20).length;

    return (
        <div className="flow">
            <DashboardHero
                eyebrow="Community accounts"
                title="Contributors"
                description="Manage your community’s gift fund balances and account activity."
                actions={
                    <>
                        <IconButton to="/deposits/new" icon={WalletCards}>Deposit</IconButton>
                        <IconButton to="/contributors/new" icon={UserPlus}>Add Person</IconButton>
                    </>
                }
            />

            <section className="metric-strip">
                <article>
                    <div className="metric-icon"><WalletCards size={20} /></div>
                    <span>Total held</span>
                    <strong>{money(totalHeld)}</strong>
                </article>
                <article>
                    <div className="metric-icon"><Users size={20} /></div>
                    <span>Contributors</span>
                    <strong>{contributors.length}</strong>
                </article>
                <article>
                    <div className="metric-icon warm"><CircleAlert size={20} /></div>
                    <span>Low balances</span>
                    <strong>{lowBalanceCount}</strong>
                </article>
            </section>

            <section className="surface">
                <div className="section-heading"><div><p className="eyebrow">Directory</p><h3>Community members</h3></div><span>{filteredContributors.length} people</span></div>
                <div className="surface-tools">
                    <div className="search-box">
                        <Search size={18} />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search contributors" />
                    </div>
                </div>

                {loading ? <LoadingSkeleton /> : error ? <p className="form-error" role="alert">{error}</p> : filteredContributors.length === 0
                    ? <EmptyState icon={ClipboardList} title="No contributors found" />
                    : (
                        <div className="people-list">
                            {filteredContributors.map(c => (
                                <div className="person-entry" key={c.id}>
                                <Link to={`/contributors/${c.id}`} className="person-row">
                                    <div className="avatar">{initials(c.name)}</div>
                                    <div className="person-main">
                                        <strong>{c.name}</strong>
                                        <span>{c.phoneNumber || 'No phone number'}</span>
                                    </div>
                                    <div className="person-note">{c.notes}</div>
                                    <div className={c.balance < 20 ? 'pill warn' : 'pill'}>{money(c.balance)}</div>
                                </Link>
                                <Link className="edit-person-link" to={`/contributors/${c.id}/edit`} aria-label={`Edit ${c.name}`} title={`Edit ${c.name}`}><Pencil size={17} /></Link>
                                </div>
                            ))}
                        </div>
                    )}
            </section>
        </div>
    );
};

export default ContributorsPage;
