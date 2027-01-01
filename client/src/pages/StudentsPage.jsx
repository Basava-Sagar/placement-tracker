import { useState } from 'react';
import { api } from '../api/client.js';
import { useApi } from '../api/useApi.js';
import StudentForm from '../components/StudentForm.jsx';
import { ErrorMessage, Loading } from '../components/Status.jsx';
import { useAction } from '../components/useAction.js';

export default function StudentsPage() {
  const students = useApi('/students');
  const meta = useApi('/meta');
  const [editing, setEditing] = useState(null);
  const { run, busy, error } = useAction();

  async function save(form) {
    if (editing) await api.put(`/students/${editing._id}`, form);
    else await api.post('/students', form);
    setEditing(null);
    await students.reload();
  }

  async function remove(student) {
    if (!window.confirm(`Delete ${student.name} and their applications?`)) return;
    await run(async () => {
      await api.delete(`/students/${student._id}`);
      if (editing?._id === student._id) setEditing(null);
      await students.reload();
    });
  }

  return (
    <>
      <h1>Students</h1>
      <ErrorMessage message={students.error || meta.error || error} />
      {students.loading && <Loading />}
      {students.data?.length === 0 && <p className="muted">No students yet. Add one below.</p>}
      {students.data?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>USN</th><th>Branch</th><th>CGPA</th><th>Backlogs</th><th /></tr></thead>
            <tbody>
              {students.data.map((student) => (
                <tr key={student._id}>
                  <td>{student.name}</td>
                  <td>{student.usn}</td>
                  <td>{student.branch}</td>
                  <td>{student.cgpa}</td>
                  <td>{student.backlogs}</td>
                  <td>
                    <button className="secondary" onClick={() => setEditing(student)}>Edit</button>
                    <button className="danger" disabled={busy} onClick={() => remove(student)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {meta.data && (
        <StudentForm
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
