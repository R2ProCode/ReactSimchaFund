import React from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import Field from '../components/Field';
import FormActions from '../components/FormActions';
import FormPage from '../components/FormPage';
import { useSaveAction } from '../utils/useSaveAction';

const EditContributorPage = () => {
    const { id } = useParams();
    const [form, setForm] = React.useState(null);
    const [loadError, setLoadError] = React.useState('');
    const { save, saving, error } = useSaveAction();

    React.useEffect(() => {
        let active = true;
        setForm(null);
        setLoadError('');
        axios.get(`/api/contributors/${id}`).then(({ data }) => {
            if (active) setForm({ name: data.name || '', phoneNumber: data.phoneNumber || '', notes: data.notes || '' });
        }).catch(() => {
            if (active) setLoadError('Could not load this contributor.');
        });
        return () => { active = false; };
    }, [id]);

    const submit = e => {
        e.preventDefault();
        save(() => axios.put(`/api/contributors/${id}`, form), `/contributors/${id}`,
            'Contributor updated successfully.', 'Could not update contributor.');
    };

    return (
        <FormPage eyebrow="Community accounts" title="Edit contributor" backTo={`/contributors/${id}`}>
            {loadError && <p className="form-error" role="alert">{loadError}</p>}
            {!form && !loadError && <div className="surface loading">Loading...</div>}
            {form && <form className="form-card" onSubmit={submit}>
                <Field label="Name">
                    <input required maxLength={100} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </Field>
                <Field label="Phone">
                    <input type="tel" maxLength={30} value={form.phoneNumber} onChange={e => setForm({ ...form, phoneNumber: e.target.value })} />
                </Field>
                <Field label="Notes">
                    <textarea maxLength={500} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
                </Field>
                <FormActions message={error} saving={saving} buttonText="Save changes" icon={Check} />
            </form>}
        </FormPage>
    );
};

export default EditContributorPage;
