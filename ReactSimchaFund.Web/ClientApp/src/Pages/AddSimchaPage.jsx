import React from 'react';
import axios from 'axios';
import { useSaveAction } from '../utils/useSaveAction';
import { Gift } from 'lucide-react';
import Field from '../components/Field';
import FormActions from '../components/FormActions';
import FormPage from '../components/FormPage';

const AddSimchaPage = () => {
    const { save, saving, error } = useSaveAction();
    const [form, setForm] = React.useState({ name: '', simchaDate: '', giftDescription: '', totalGiftCost: '' });

    const addSimcha = (e) => {
        e.preventDefault();
        save(() => axios.post('/api/simchas', {
            ...form,
            totalGiftCost: Number(form.totalGiftCost || 0)
        }), '/simchas', 'Simcha added successfully.', 'Could not add simcha.');
    };

    return (
        <FormPage eyebrow="New occasion" title="Add a simcha" backTo="/simchas">
            <form onSubmit={addSimcha} className="form-card">
                <Field label="Name">
                    <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </Field>
                <Field label="Date">
                    <input required type="date" value={form.simchaDate} onChange={e => setForm({ ...form, simchaDate: e.target.value })} />
                </Field>
                <Field label="Gift">
                    <input value={form.giftDescription} onChange={e => setForm({ ...form, giftDescription: e.target.value })} />
                </Field>
                <Field label="Gift cost">
                    <input type="number" min="0" step="0.01" value={form.totalGiftCost} onChange={e => setForm({ ...form, totalGiftCost: e.target.value })} />
                </Field>
                <FormActions message={error} saving={saving} buttonText="Save Simcha" icon={Gift} />
            </form>
        </FormPage>
    );
};

export default AddSimchaPage;
