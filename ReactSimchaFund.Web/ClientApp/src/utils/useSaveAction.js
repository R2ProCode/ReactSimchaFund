import React from 'react';
import { useNavigate } from 'react-router-dom';

export function useSaveAction() {
    const navigate = useNavigate();
    const [error, setError] = React.useState('');
    const [saving, setSaving] = React.useState(false);
    const inFlight = React.useRef(false);

    const save = async (request, destination, successMessage, fallbackError) => {
        if (inFlight.current) return;
        inFlight.current = true;
        setSaving(true);
        setError('');
        try {
            await request();
            navigate(destination, { replace: true, state: { successMessage } });
        } catch (failure) {
            const data = failure.response?.data;
            setError(typeof data === 'string' ? data : data?.message || fallbackError);
        } finally {
            inFlight.current = false;
            setSaving(false);
        }
    };

    return { save, saving, error };
}
