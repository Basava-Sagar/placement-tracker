import { useState } from 'react';
import { ErrorMessage } from './Status.jsx';
import { useAction } from './useAction.js';

const EMPTY = { name: '', usn: '', branch: '', cgpa: '', backlogs: 0 };

export default function StudentForm({ branches, initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial ?? EMPTY);
  const { run, busy, error } = useAction();
  const set = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    if ((await run(() => onSave(form))) && !initial) setForm(EMPTY);
  }

  return (
    <form onSubmit={submit} className="card">
      <h2>{initial ? 'Edit student' : 'Add a student'}</h2>
      <div className="grid">
        <label>Name<input required maxLength={80} value={form.name} onChange={set('name')} /></label>
        <label>USN<input required value={form.usn} onChange={set('usn')} /></label>
        <label>Branch
          <select required value={form.branch} onChange={set('branch')}>
            <option value="">Select</option>
            {branches.map((branch) => <option key={branch}>{branch}</option>)}
          </select>
        </label>
        <label>CGPA<input required type="number" min="0" max="10" step="0.01" value={form.cgpa} onChange={set('cgpa')} /></label>
        <label>Active backlogs<input required type="number" min="0" step="1" value={form.backlogs} onChange={set('backlogs')} /></label>
      </div>
      <ErrorMessage message={error} />
      <button disabled={busy}>{busy ? 'Saving…' : 'Save student'}</button>
      {onCancel && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
