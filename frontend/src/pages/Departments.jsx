import { useEffect, useState } from 'react';
import { getDepartmentPerformance } from '../services/api';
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

export default function Departments() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDepartmentPerformance()
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading departments...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Department-wise Performance</h2>
          <p>Compare workload, staffing and bed usage across departments</p>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Currently Admitted Patients by Department</h3>
        </div>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="name"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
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
            <Bar dataKey="currentlyAdmitted" name="Currently Admitted" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="doctors" name="Doctors" fill="#a855f7" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Detailed Performance</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Department</th>
                <th>Head</th>
                <th>Admitted</th>
                <th>Total Patients</th>
                <th>Doctors</th>
                <th>Beds (Occ/Total)</th>
                <th>Occupancy</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d._id}>
                  <td>
                    <strong>{d.name}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {d.code}
                    </div>
                  </td>
                  <td>{d.head || '—'}</td>
                  <td>{d.currentlyAdmitted}</td>
                  <td>{d.totalPatients}</td>
                  <td>{d.doctors}</td>
                  <td>
                    {d.occupiedBeds}/{d.totalBeds}
                  </td>
                  <td style={{ minWidth: 150 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span>{d.occupancyRate}%</span>
                      <div className="progress-bar" style={{ flex: 1 }}>
                        <div
                          className={`fill ${
                            d.occupancyRate > 80
                              ? 'high'
                              : d.occupancyRate > 50
                              ? 'medium'
                              : 'low'
                          }`}
                          style={{ width: `${d.occupancyRate}%` }}
                        />
                      </div>
                    </div>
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
