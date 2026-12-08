import { useEffect, useState } from 'react';
import { getBedOccupancy } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const COLORS = ['#22c55e', '#ef4444', '#f59e0b', '#94a3b8'];

export default function Beds() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getBedOccupancy()
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading bed data...</div>;
  if (!data) return <div className="empty">Failed to load data</div>;

  const statusData = data.byStatus.map((s) => ({
    name: s._id,
    value: s.count,
  }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Bed Occupancy Reports</h2>
          <p>Real-time bed status across departments and types</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Occupancy by Department</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.byDepartment}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="_id"
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={70}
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
              <Bar dataKey="occupied" name="Occupied" fill="#ef4444" stackId="a" />
              <Bar dataKey="available" name="Available" fill="#22c55e" stackId="a" />
              <Bar dataKey="maintenance" name="Maintenance" fill="#f59e0b" stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Status Distribution</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {statusData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: 8,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Department Occupancy Rates</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Department</th>
                <th>Total</th>
                <th>Occupied</th>
                <th>Available</th>
                <th>Maintenance</th>
                <th>Occupancy Rate</th>
              </tr>
            </thead>
            <tbody>
              {data.byDepartment.map((d) => (
                <tr key={d._id}>
                  <td><strong>{d._id}</strong></td>
                  <td>{d.total}</td>
                  <td>{d.occupied}</td>
                  <td>{d.available}</td>
                  <td>{d.maintenance}</td>
                  <td style={{ minWidth: 160 }}>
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
