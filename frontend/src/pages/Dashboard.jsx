import { useEffect, useState } from 'react';
import {
  getDashboard,
  getAdmissions,
  getDepartmentPerformance,
  getPatientDemographics,
} from '../services/api';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#06b6d4', '#ef4444', '#94a3b8'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [admissions, setAdmissions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [demographics, setDemographics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [s, a, d, demo] = await Promise.all([
          getDashboard(),
          getAdmissions(30),
          getDepartmentPerformance(),
          getPatientDemographics(),
        ]);
        setStats(s.data);
        setAdmissions(
          a.data.map((item) => ({
            date: item._id.slice(5), // MM-DD
            count: item.count,
          }))
        );
        setDepartments(d.data);
        setDemographics(demo.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (!stats) return <div className="empty">Failed to load data</div>;

  const genderData =
    demographics?.byGender?.map((g) => ({
      name: g._id,
      value: g.count,
    })) || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Hospital operations overview at a glance</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="label">Total Patients</div>
          <div className="value">{stats.totalPatients}</div>
          <div className="sub">{stats.admittedPatients} currently admitted</div>
        </div>
        <div className="stat-card green">
          <div className="label">Available Doctors</div>
          <div className="value">
            {stats.availableDoctors}/{stats.totalDoctors}
          </div>
          <div className="sub">
            {stats.totalDoctors > 0
              ? Math.round((stats.availableDoctors / stats.totalDoctors) * 100)
              : 0}
            % available
          </div>
        </div>
        <div className="stat-card orange">
          <div className="label">Bed Occupancy</div>
          <div className="value">{stats.occupancyRate}%</div>
          <div className="sub">
            {stats.occupiedBeds} of {stats.totalBeds} beds occupied
          </div>
        </div>
        <div className="stat-card purple">
          <div className="label">Departments</div>
          <div className="value">{stats.departments}</div>
          <div className="sub">{stats.availableBeds} beds free</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Admission Trends (Last 30 Days)</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={admissions}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: 8,
                }}
              />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#3b82f6"
                fill="url(#colorCount)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Patients by Gender</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={genderData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={3}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
              >
                {genderData.map((_, i) => (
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
          <h3>Department-wise Performance</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Department</th>
                <th>Admitted</th>
                <th>Total Patients</th>
                <th>Doctors</th>
                <th>Beds</th>
                <th>Occupancy</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((d) => (
                <tr key={d._id}>
                  <td>
                    <strong>{d.name}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {d.code}
                    </div>
                  </td>
                  <td>{d.currentlyAdmitted}</td>
                  <td>{d.totalPatients}</td>
                  <td>{d.doctors}</td>
                  <td>
                    {d.occupiedBeds}/{d.totalBeds}
                  </td>
                  <td style={{ minWidth: 140 }}>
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
