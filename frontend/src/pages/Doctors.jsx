import { useEffect, useState } from 'react';
import { getDoctorAnalytics, toggleDoctorAvailability } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

export default function Doctors() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    getDoctorAnalytics()
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggle = async (id) => {
    try {
      await toggleDoctorAvailability(id);
      load();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="loading">Loading doctors...</div>;
  if (!data) return <div className="empty">Failed to load data</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Doctor Availability Analytics</h2>
          <p>Monitor doctor status across specializations and departments</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="label">Total Doctors</div>
          <div className="value">{data.summary.total}</div>
        </div>
        <div className="stat-card green">
          <div className="label">Available</div>
          <div className="value">{data.summary.available}</div>
        </div>
        <div className="stat-card red">
          <div className="label">Unavailable</div>
          <div className="value">{data.summary.unavailable}</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>By Specialization</h3>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.bySpecialization} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis
                type="category"
                dataKey="_id"
                width={140}
                tick={{ fill: '#94a3b8', fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  background: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: 8,
                }}
              />
              <Legend />
              <Bar dataKey="available" name="Available" fill="#22c55e" stackId="a" />
              <Bar
                dataKey={(d) => d.total - d.available}
                name="Unavailable"
                fill="#ef4444"
                stackId="a"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>By Department</h3>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.byDepartment}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="_id"
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                interval={0}
                angle={-20}
                textAnchor="end"
                height={60}
              />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: 8,
                }}
              />
              <Legend />
              <Bar dataKey="available" name="Available" fill="#3b82f6" />
              <Bar dataKey="total" name="Total" fill="#334155" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>All Doctors</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Specialization</th>
                <th>Department</th>
                <th>Experience</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.doctors.map((doc) => (
                <tr key={doc._id}>
                  <td><strong>{doc.name}</strong></td>
                  <td>{doc.specialization}</td>
                  <td>{doc.department?.name || '—'}</td>
                  <td>{doc.experienceYears} yrs</td>
                  <td>
                    <span className={`badge ${doc.isAvailable ? 'available' : 'occupied'}`}>
                      {doc.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => handleToggle(doc._id)}
                    >
                      Toggle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
