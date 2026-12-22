import React from 'react';
import axios from 'axios';
import { useSaveAction } from '../utils/useSaveAction';
import { Coins } from 'lucide-react';
import Field from '../components/Field';
import FormActions from '../components/FormActions';
import FormPage from '../components/FormPage';

const RecordDepositPage = () => {
    const { save, saving, error } = useSaveAction();
    const [contributors, setContributors] = React.useState([]);
    const [deposit, setDeposit] = React.useState({ contributorId: '', amount: '', description: '' });

    React.useEffect(() => {
        axios.get('/api/contributors').then(response => setContributors(response.data));
    }, []);

    const addDeposit = (e) => {
        e.preventDefault();
        save(() => axios.post(`/api/contributors/${deposit.contributorId}/deposits`, {
            amount: Number(deposit.amount || 0),
            description: deposit.description
        }), '/contributors', 'Deposit recorded successfully.', 'Could not record deposit.');
    };

    return (
        <FormPage eyebrow="Add money" title="Record a deposit" backTo="/contributors">
            <form onSubmit={addDeposit} className="form-card">
                <Field label="Contributor">
                    <select value={deposit.contributorId} onChange={e => setDeposit({ ...deposit, contributorId: e.target.value })} required>
                        <option value="">Choose contributor</option>
                        {contributors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </Field>
                <Field label="Amount">
                    <input required type="number" min="0.01" step="0.01" value={deposit.amount} onChange={e => setDeposit({ ...deposit, amount: e.target.value })} />
                </Field>
                <Field label="Description">
                    <input value={deposit.description} onChange={e => setDeposit({ ...deposit, description: e.target.value })} />
                </Field>
                <FormActions message={error} saving={saving} buttonText="Record Deposit" icon={Coins} />
            </form>
        </FormPage>
    );
};

export default RecordDepositPage;
