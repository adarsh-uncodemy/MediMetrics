import { useEffect, useState } from 'react';
import {
  getPatients,
  getDepartments,
  getDoctors,
  getBeds,
  createPatient,
  updatePatient,
} from '../services/api';

const emptyForm = {
  name: '',
  age: '',
  gender: 'male',
  contact: '',
  bloodGroup: 'O+',
  department: '',
  doctor: '',
  bed: '',
  diagnosis: '',
  status: 'admitted',
};

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [beds, setBeds] = useState([]);
  const [status, setStatus] = useState('');
  const [department, setDepartment] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadPatients = () => {
    setLoading(true);
    const params = {};
    if (status) params.status = status;
    if (department) params.department = department;
    if (search) params.search = search;

    getPatients(params)
      .then((res) => setPatients(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getDepartments().then((res) => setDepartments(res.data)).catch(console.error);
    getDoctors().then((res) => setDoctors(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    loadPatients();
  }, [status, department, search]);

  // When department changes in form, load available beds + filter doctors
  useEffect(() => {
    if (form.department) {
      getBeds({ department: form.department, status: 'available' })
        .then((res) => setBeds(res.data))
        .catch(console.error);
    } else {
      setBeds([]);
    }
  }, [form.department]);

  const filteredDoctors = form.department
    ? doctors.filter((d) => d.department?._id === form.department || d.department === form.department)
    : doctors;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'department' ? { doctor: '', bed: '' } : {}),
    }));
  };

  const handleAdmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        age: Number(form.age),
        admissionDate: new Date().toISOString(),
      };
      if (!payload.bed) delete payload.bed;
      if (!payload.doctor) delete payload.doctor;

      await createPatient(payload);
      setShowModal(false);
      setForm(emptyForm);
      loadPatients();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to admit patient');
    } finally {
      setSaving(false);
    }
  };

  const handleDischarge = async (id) => {
    if (!window.confirm('Discharge this patient and free the bed?')) return;
    try {
      await updatePatient(id, {
        status: 'discharged',
        dischargeDate: new Date().toISOString(),
      });
      loadPatients();
    } catch (err) {
      console.error(err);
      alert('Failed to discharge patient');
    }
  };

  const exportCSV = () => {
    const headers = [
      'Name',
      'Age',
      'Gender',
      'Department',
      'Doctor',
      'Bed',
      'Admission Date',
      'Status',
      'Diagnosis',
    ];
    const rows = patients.map((p) => [
      p.name,
      p.age,
      p.gender,
      p.department?.name || '',
      p.doctor?.name || '',
      p.bed?.bedNumber || '',
      new Date(p.admissionDate).toLocaleDateString('en-IN'),
      p.status,
      p.diagnosis || '',
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medimetrics-patients-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Patients</h2>
          <p>View, admit, discharge and export patient records</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-outline" onClick={exportCSV}>
            Export CSV
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Admit Patient
          </button>
        </div>
      </div>

      {/* Filters */}
      <div
        className="card"
        style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}
      >
        <div className="form-group" style={{ marginBottom: 0, minWidth: 180 }}>
          <label>Search by name</label>
          <input
            type="text"
            placeholder="Patient name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0, minWidth: 160 }}>
          <label>Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            <option value="admitted">Admitted</option>
            <option value="under-treatment">Under Treatment</option>
            <option value="critical">Critical</option>
            <option value="discharged">Discharged</option>
          </select>
        </div>
        <div className="form-group" style={{ marginBottom: 0, minWidth: 180 }}>
          <label>Department</label>
          <select value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="">All</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-header">
          <h3>{loading ? 'Loading...' : `${patients.length} patients`}</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Age / Gender</th>
                <th>Department</th>
                <th>Doctor</th>
                <th>Bed</th>
                <th>Admission</th>
                <th>Status</th>
                <th>Diagnosis</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p._id}>
                  <td>
                    <strong>{p.name}</strong>
                  </td>
                  <td>
                    {p.age} / {p.gender}
                  </td>
                  <td>{p.department?.name || '—'}</td>
                  <td>{p.doctor?.name || '—'}</td>
                  <td>{p.bed?.bedNumber || '—'}</td>
                  <td>{new Date(p.admissionDate).toLocaleDateString('en-IN')}</td>
                  <td>
                    <span className={`badge ${p.status}`}>{p.status}</span>
                  </td>
                  <td
                    style={{
                      maxWidth: 140,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {p.diagnosis || '—'}
                  </td>
                  <td>
                    {p.status !== 'discharged' && (
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => handleDischarge(p._id)}
                      >
                        Discharge
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {!loading && patients.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    No patients found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admit Patient Modal */}
      {showModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.65)',
            display: 'grid',
            placeItems: 'center',
            zIndex: 100,
            padding: '1rem',
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 560,
              maxHeight: '90vh',
              overflowY: 'auto',
              margin: 0,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card-header">
              <h3>Admit New Patient</h3>
              <button className="btn btn-outline btn-sm" onClick={() => setShowModal(false)}>
                Close
              </button>
            </div>

            {error && (
              <div
                style={{
                  background: 'rgba(239,68,68,0.12)',
                  color: 'var(--danger)',
                  padding: '0.65rem 0.9rem',
                  borderRadius: 8,
                  marginBottom: '1rem',
                  fontSize: '0.85rem',
                }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleAdmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="Patient name"
                  />
                </div>
                <div className="form-group">
                  <label>Age *</label>
                  <input
                    name="age"
                    type="number"
                    min="0"
                    max="120"
                    value={form.age}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Gender *</label>
                  <select name="gender" value={form.gender} onChange={handleChange}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Contact</label>
                  <input
                    name="contact"
                    value={form.contact}
                    onChange={handleChange}
                    placeholder="Phone number"
                  />
                </div>
                <div className="form-group">
                  <label>Blood Group</label>
                  <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={form.status} onChange={handleChange}>
                    <option value="admitted">Admitted</option>
                    <option value="under-treatment">Under Treatment</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Department *</label>
                  <select
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select department</option>
                    {departments.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Doctor</label>
                  <select name="doctor" value={form.doctor} onChange={handleChange}>
                    <option value="">Select doctor</option>
                    {filteredDoctors.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name} ({d.specialization})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Bed (available only)</label>
                  <select name="bed" value={form.bed} onChange={handleChange}>
                    <option value="">No bed assigned</option>
                    {beds.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.bedNumber} — {b.type} ({b.ward})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Diagnosis</label>
                  <input
                    name="diagnosis"
                    value={form.diagnosis}
                    onChange={handleChange}
                    placeholder="Primary diagnosis"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Admitting...' : 'Admit Patient'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
