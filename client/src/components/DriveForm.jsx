import { useState } from 'react';
import { ErrorMessage } from './Status.jsx';
import { useAction } from './useAction.js';

const EMPTY = { company: '', role: '', ctc: '', minCgpa: '', maxBacklogs: 0, branches: [], deadline: '' };

export default function DriveForm({ branches, initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial ?? EMPTY);
  const { run, busy, error } = useAction();
  const set = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const toggleBranch = (branch) =>
    setForm({
      ...form,
      branches: form.branches.includes(branch)
        ? form.branches.filter((b) => b !== branch)
        : [...form.branches, branch],
    });

  async function submit(event) {
    event.preventDefault();
    if ((await run(() => onSave(form))) && !initial) setForm(EMPTY);
  }

  return (
    <form onSubmit={submit} className="card">
      <h2>{initial ? 'Edit drive' : 'Add a drive'}</h2>
      <div className="grid">
        <label>Company<input required maxLength={80} value={form.company} onChange={set('company')} /></label>
        <label>Role<input required maxLength={80} value={form.role} onChange={set('role')} /></label>
        <label>CTC (LPA)<input required type="number" min="0" step="0.1" value={form.ctc} onChange={set('ctc')} /></label>
        <label>Minimum CGPA<input required type="number" min="0" max="10" step="0.01" value={form.minCgpa} onChange={set('minCgpa')} /></label>
        <label>Backlogs allowed<input required type="number" min="0" step="1" value={form.maxBacklogs} onChange={set('maxBacklogs')} /></label>
        <label>Apply by<input required type="date" value={form.deadline} onChange={set('deadline')} /></label>
      </div>
      <fieldset>
        <legend>Eligible branches</legend>
        {branches.map((branch) => (
          <label key={branch} className="check">
            <input type="checkbox" checked={form.branches.includes(branch)} onChange={() => toggleBranch(branch)} />
            {branch}
          </label>
        ))}
      </fieldset>
      <ErrorMessage message={error} />
      <button disabled={busy}>{busy ? 'Saving…' : 'Save drive'}</button>
      {onCancel && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
