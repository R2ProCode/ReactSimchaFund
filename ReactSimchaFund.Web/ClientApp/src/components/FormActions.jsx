import React from 'react';

const FormActions = ({ message, buttonText, icon, saving = false }) => {
    const Icon = icon;

    return (
        <div className="form-actions">
            <button disabled={saving}>
                <Icon size={18} />
                {saving ? 'Saving...' : buttonText}
            </button>
            {message && <p className="form-error" role="alert">{message}</p>}
        </div>
    );
};

export default FormActions;
