import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { BotMessageSquare, Gift, Users, LayoutDashboard, Moon, Sun } from 'lucide-react';
import SuccessNotice from './SuccessNotice';

const Layout = ({ children }) => {
    const location = useLocation();
    const [dark, setDark] = React.useState(() => {
        try {
            const saved = localStorage.getItem('simcha-theme');
            return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
        } catch { return false; }
    });
    React.useEffect(() => {
        document.documentElement.dataset.theme = dark ? 'dark' : 'light';
        try { localStorage.setItem('simcha-theme', dark ? 'dark' : 'light'); } catch { /* Storage may be unavailable. */ }
    }, [dark]);
    return (
        <div className="shell">
            <header className="topbar">
                <div className="brand">
                    <div className="brand-mark">
                        <Gift size={22} />
                    </div>
                    <div>
                    <p className="eyebrow">Neighborhood gift fund</p>
                    <h1>Simcha Fund</h1>
                    </div>
                </div>
                <div className="header-controls">
                <nav className="nav-tabs" aria-label="Main navigation">
                    <NavLink to="/" end><LayoutDashboard size={17} />Dashboard</NavLink>
                    <NavLink to="/contributors"><Users size={17} />Contributors</NavLink>
                    <NavLink to="/simchas"><Gift size={17} />Simchas</NavLink>
                    <NavLink to="/ai-messages"><BotMessageSquare size={17} />AI Messages</NavLink>
                </nav>
                <button className="theme-toggle" type="button" onClick={() => setDark(!dark)}
                    aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}>
                    {dark ? <Sun size={19} /> : <Moon size={19} />}
                </button>
                </div>
            </header>
            <main>
                {location.state?.successMessage && <SuccessNotice key={location.key} message={location.state.successMessage} />}
                {children}
            </main>
            <footer className="site-footer"><span>Simcha Fund</span><span>Community gift management</span></footer>
        </div>
    )
}

export default Layout;
