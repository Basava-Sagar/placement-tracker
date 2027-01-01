import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../api/useApi.js';
import DriveForm from '../components/DriveForm.jsx';
import { ErrorMessage, Loading } from '../components/Status.jsx';
import { useAction } from '../components/useAction.js';

export default function DrivesPage() {
  const drives = useApi('/drives');
  const meta = useApi('/meta');
  const [editing, setEditing] = useState(null);
  const { run, busy, error } = useAction();

  async function save(form) {
    if (editing) await api.put(`/drives/${editing._id}`, form);
    else await api.post('/drives', form);
    setEditing(null);
    await drives.reload();
  }

  async function remove(drive) {
    if (!window.confirm(`Delete ${drive.company} and all its applications?`)) return;
    await run(async () => {
      await api.delete(`/drives/${drive._id}`);
      if (editing?._id === drive._id) setEditing(null);
      await drives.reload();
    });
  }

  return (
    <>
      <h1>Drives</h1>
      <ErrorMessage message={drives.error || meta.error || error} />
      {drives.loading && <Loading />}
      {drives.data?.length === 0 && <p className="muted">No drives yet. Add the first one below.</p>}
      {drives.data?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Company</th><th>Role</th><th>CTC</th><th>Min CGPA</th><th>Apply by</th><th /></tr></thead>
            <tbody>
              {drives.data.map((drive) => (
                <tr key={drive._id}>
                  <td><Link to={`/drives/${drive._id}`}>{drive.company}</Link></td>
                  <td>{drive.role}</td>
                  <td>{drive.ctc} LPA</td>
                  <td>{drive.minCgpa}</td>
                  <td>{drive.deadline}</td>
                  <td>
                    <button className="secondary" onClick={() => setEditing(drive)}>Edit</button>
                    <button className="danger" disabled={busy} onClick={() => remove(drive)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {meta.data && (
        <DriveForm
          key={editing?._id ?? 'new'}
          branches={meta.data.branches}
          initial={editing}
          onSave={save}
          onCancel={editing ? () => setEditing(null) : null}
        />
      )}
    </>
  );
}
