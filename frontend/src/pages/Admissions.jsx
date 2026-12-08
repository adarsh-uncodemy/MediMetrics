import { useEffect, useState } from 'react';
import { getAdmissions } from '../services/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function Admissions() {
  const [data, setData] = useState([]);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getAdmissions(days)
      .then((res) => {
        setData(
          res.data.map((item) => ({
            date: item._id,
            count: item.count,
          }))
        );
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [days]);

  const total = data.reduce((s, d) => s + d.count, 0);
  const avg = data.length ? (total / data.length).toFixed(1) : 0;
  const peak = data.length ? Math.max(...data.map((d) => d.count)) : 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Patient Admission Trends</h2>
          <p>Track daily admission patterns over time</p>
        </div>
        <select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          style={{
            padding: '0.5rem 0.85rem',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            color: 'var(--text)',
          }}
        >
          <option value={7}>Last 7 days</option>
          <option value={14}>Last 14 days</option>
          <option value={30}>Last 30 days</option>
          <option value={45}>Last 45 days</option>
        </select>
      </div>

      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="label">Total Admissions</div>
          <div className="value">{total}</div>
          <div className="sub">in selected period</div>
        </div>
        <div className="stat-card green">
          <div className="label">Daily Average</div>
          <div className="value">{avg}</div>
          <div className="sub">admissions / day</div>
        </div>
        <div className="stat-card orange">
          <div className="label">Peak Day</div>
          <div className="value">{peak}</div>
          <div className="sub">highest single day</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Daily Admissions</h3>
        </div>
        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis
                dataKey="date"
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                tickFormatter={(v) => v.slice(5)}
              />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: 8,
                }}
                labelFormatter={(v) => `Date: ${v}`}
              />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
