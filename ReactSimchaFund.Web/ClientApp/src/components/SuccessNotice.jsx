import React from 'react';
import { CheckCircle, X } from 'lucide-react';

const SuccessNotice = ({ message }) => {
    const [visible, setVisible] = React.useState(true);
    React.useEffect(() => {
        const timer = setTimeout(() => setVisible(false), 6000);
        return () => clearTimeout(timer);
    }, []);

    if (!visible) return null;
    return (
        <div className="success-notice" role="status">
            <CheckCircle size={20} />
            <span>{message}</span>
            <button type="button" aria-label="Dismiss notification" onClick={() => setVisible(false)}><X size={17} /></button>
        </div>
    );
};

export default SuccessNotice;
