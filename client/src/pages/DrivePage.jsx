import { useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../api/useApi.js';
import { ErrorMessage, Loading } from '../components/Status.jsx';
import { useAction } from '../components/useAction.js';

function csvValue(value) {
  let text = String(value ?? '');
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export default function DrivePage() {
  const { id } = useParams();
  const drive = useApi(`/drives/${id}`);
  const eligibility = useApi(`/drives/${id}/eligibility`);
  const applications = useApi(`/applications?drive=${id}`);
  const meta = useApi('/meta');
  const { run, busy, error } = useAction();

  function exportApplications() {
    const rows = [
      ['Student', 'USN', 'Branch', 'Status'],
      ...applications.data.map((application) => [
        application.student.name,
        application.student.usn,
        application.student.branch,
        application.status,
      ]),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map(csvValue).join(',')).join('\r\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const company = drive.data.company.trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
    link.href = url;
    link.download = `${company || 'drive'}-applications.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const loadError = drive.error || eligibility.error || applications.error || meta.error;
  if (loadError) return <ErrorMessage message={loadError} />;
  if (!drive.data || !eligibility.data || !applications.data || !meta.data) return <Loading />;

  const appliedIds = new Set(applications.data.map((a) => a.student._id));
  const notApplied = eligibility.data.filter((s) => !appliedIds.has(s._id));

  // Reload even after a failure, so the screen matches the database.
  const change = (action) =>
    run(async () => {
      try {
        await action();
      } finally {
        await applications.reload();
      }
    });

  return (
    <>
      <h1>{drive.data.company}: {drive.data.role}</h1>
      <p className="muted">
        {drive.data.ctc} LPA · CGPA {drive.data.minCgpa}+ · {drive.data.maxBacklogs} backlog(s) allowed ·{' '}
        {drive.data.branches.join(', ')} · apply by {drive.data.deadline}
      </p>
      <ErrorMessage message={error} />

      <h2>Applications ({applications.data.length})</h2>
      <button
        className="secondary"
        disabled={applications.data.length === 0}
        onClick={exportApplications}
      >
        Export CSV
      </button>
      {applications.data.length === 0 ? (
        <p className="muted">No applications yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>USN</th><th>Status</th><th>Move to</th><th /></tr></thead>
            <tbody>
              {applications.data.map((application) => (
                <tr key={application._id}>
                  <td>{application.student.name}</td>
                  <td>{application.student.usn}</td>
                  <td><span className={`badge ${application.status}`}>{application.status}</span></td>
                  <td>
                    {meta.data.transitions[application.status].map((status) => (
                      <button
                        key={status}
                        className="secondary"
                        disabled={busy}
                        onClick={() => change(() => api.patch(`/applications/${application._id}/status`, { status }))}
                      >
                        {status}
                      </button>
                    ))}
                  </td>
                  <td>
                    {application.statusHistory?.length > 0 && (
                      <button
                        className="secondary"
                        disabled={busy}
                        onClick={() => change(() => api.patch(`/applications/${application._id}/undo`))}
                      >
                        Undo
                      </button>
                    )}
                    <button
                      className="danger"
                      disabled={busy}
                      onClick={() =>
                        window.confirm('Remove this application?') &&
                        change(() => api.delete(`/applications/${application._id}`))
                      }
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Other students</h2>
      {notApplied.length === 0 ? (
        <p className="muted">No other students.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Branch</th><th>CGPA</th><th>Eligibility</th></tr></thead>
            <tbody>
              {notApplied.map((student) => (
                <tr key={student._id}>
                  <td>{student.name}</td>
                  <td>{student.branch}</td>
                  <td>{student.cgpa}</td>
                  <td>
                    {student.reasons.length > 0 ? (
                      <span className="muted">{student.reasons.join(', ')}</span>
                    ) : (
                      <button
                        disabled={busy}
                        onClick={() => change(() => api.post('/applications', { driveId: id, studentId: student._id }))}
                      >
                        Add application
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
