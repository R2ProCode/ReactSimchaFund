import React from 'react';
import axios from 'axios';
import { useSaveAction } from '../utils/useSaveAction';
import { Check } from 'lucide-react';
import Field from '../components/Field';
import FormActions from '../components/FormActions';
import FormPage from '../components/FormPage';

const AddContributorPage = () => {
    const { save, saving, error } = useSaveAction();
    const [form, setForm] = React.useState({ name: '', phoneNumber: '', notes: '', openingDeposit: '' });

    const addContributor = (e) => {
        e.preventDefault();
        save(() => axios.post('/api/contributors', {
            ...form,
            openingDeposit: Number(form.openingDeposit || 0)
        }), '/contributors', 'Contributor added successfully.', 'Could not add contributor.');
    };

    return (
        <FormPage eyebrow="New contributor" title="Add a person" backTo="/contributors">
            <form onSubmit={addContributor} className="form-card">
                <Field label="Name">
                    <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </Field>
                <Field label="Phone">
                    <input value={form.phoneNumber} onChange={e => setForm({ ...form, phoneNumber: e.target.value })} />
                </Field>
                <Field label="Opening deposit">
                    <input type="number" min="0" step="0.01" value={form.openingDeposit} onChange={e => setForm({ ...form, openingDeposit: e.target.value })} />
                </Field>
                <Field label="Notes">
                    <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}></textarea>
                </Field>
                <FormActions message={error} saving={saving} buttonText="Save Contributor" icon={Check} />
            </form>
        </FormPage>
    );
};

export default AddContributorPage;
