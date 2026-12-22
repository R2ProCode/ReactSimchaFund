import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { BotMessageSquare, Gift, Users } from 'lucide-react';
import SuccessNotice from './SuccessNotice';

const Layout = ({ children }) => {
    const location = useLocation();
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
                <nav className="nav-tabs">
                    <NavLink to="/" end><Users size={17} />Contributors</NavLink>
                    <NavLink to="/simchas"><Gift size={17} />Simchas</NavLink>
                    <NavLink to="/ai-messages"><BotMessageSquare size={17} />AI Messages</NavLink>
                </nav>
            </header>
            <main>
                {location.state?.successMessage && <SuccessNotice key={location.key} message={location.state.successMessage} />}
                {children}
            </main>
        </div>
    )
}

export default Layout;
