import { useState } from 'react';
import {
  BarChart3,
  Download,
  Users,
  CheckCircle2,
  Clock,
  Gauge,
  TrendingUp,
  ChevronDown,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useAnalytics, useQuestions } from '../../hooks/useSurveys';
import { analyticsData as fallbackAnalyticsData } from '../../data/mockData';
import KpiCard from '../common/KpiCard';

const COLORS = ['#16A34A', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
const NPS_COLORS = { detractor: '#EF4444', passive: '#F59E0B', promoter: '#16A34A' };

function ChartCard({ title, children, className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-gray-200 p-5 ${className}`}>
      <h3 className="text-sm font-semibold text-gray-700 mb-4">{title}</h3>
      {children}
    </div>
  );
}

function QuestionAnalysis({ question, data }) {
  if (!data) return null;

  if (question.type === 'single_choice' || question.type === 'dropdown') {
    const chartData = Object.entries(data).map(([key, count]) => {
      const opt = question.options.find((o) => o.value === key);
      return { name: opt?.label || key, count };
    }).sort((a, b) => b.count - a.count);

    const total = chartData.reduce((s, d) => s + d.count, 0);

    return (
      <div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} layout="vertical" margin={{ left: 80 }}>
            <XAxis type="number" />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={80} />
            <Tooltip formatter={(val) => [`${val} (${Math.round((val / total) * 100)}%)`, 'Responses']} />
            <Bar dataKey="count" fill="#16A34A" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (question.type === 'multiple_choice') {
    const chartData = Object.entries(data).map(([key, count]) => {
      const opt = question.options.find((o) => o.value === key);
      return { name: opt?.label || key, count };
    }).sort((a, b) => b.count - a.count);

    return (
      <div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} layout="vertical" margin={{ left: 100 }}>
            <XAxis type="number" />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={100} />
            <Tooltip />
            <Bar dataKey="count" fill="#22c55e" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (question.type === 'nps') {
    return (
      <div className="flex items-center gap-6">
        <div className="text-center">
          <span className="text-4xl font-bold text-green-600">{data.avg}</span>
          <p className="text-xs text-gray-400 mt-1">Average NPS</p>
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 w-20">Promoters</span>
            <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 rounded-full" style={{ width: `${data.promoters}%` }} />
            </div>
            <span className="text-xs font-medium text-green-600 w-10 text-right">{data.promoters}%</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 w-20">Passives</span>
            <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-yellow-500 rounded-full" style={{ width: `${data.passives}%` }} />
            </div>
            <span className="text-xs font-medium text-yellow-600 w-10 text-right">{data.passives}%</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 w-20">Detractors</span>
            <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-red-500 rounded-full" style={{ width: `${data.detractors}%` }} />
            </div>
            <span className="text-xs font-medium text-red-600 w-10 text-right">{data.detractors}%</span>
          </div>
        </div>
      </div>
    );
  }

  if (question.type === 'rating_stars') {
    const distribution = data.distribution || [];
    const chartData = distribution.map((count, i) => ({ stars: `${i + 1} star${i > 0 ? 's' : ''}`, count }));
    return (
      <div className="flex items-center gap-6">
        <div className="text-center">
          <span className="text-4xl font-bold text-yellow-500">{data.avg}</span>
          <p className="text-xs text-gray-400 mt-1">Average / 5</p>
        </div>
        <div className="flex-1">
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={chartData}>
              <XAxis dataKey="stars" tick={{ fontSize: 10 }} />
              <YAxis hide />
              <Tooltip />
              <Bar dataKey="count" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (question.type === 'yes_no') {
    const chartData = [
      { name: 'Yes', value: data.yes, color: '#16A34A' },
      { name: 'No', value: data.no, color: '#EF4444' },
    ];
    return (
      <div className="flex items-center gap-6">
        <ResponsiveContainer width={120} height={120}>
          <PieChart>
            <Pie data={chartData} dataKey="value" cx="50%" cy="50%" innerRadius={30} outerRadius={50}>
              {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-sm text-gray-600">Yes: {data.yes}%</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span className="text-sm text-gray-600">No: {data.no}%</span>
          </div>
        </div>
      </div>
    );
  }

  if (question.type === 'matrix') {
    const chartData = Object.entries(data).map(([key, avg]) => ({
      name: key.charAt(0).toUpperCase() + key.slice(1),
      average: avg,
    }));
    return (
      <div>
        <ResponsiveContainer width="100%" height={150}>
          <BarChart data={chartData} layout="vertical" margin={{ left: 80 }}>
            <XAxis type="number" domain={[0, 5]} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={80} />
            <Tooltip formatter={(val) => [val.toFixed(1), 'Average']} />
            <Bar dataKey="average" fill="#16A34A" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return <p className="text-sm text-gray-400">Visualization not available for this type</p>;
}

export default function SurveyAnalytics({ survey }) {
  const { analytics: fetchedAnalytics, loading: analyticsLoading } = useAnalytics(survey.id);
  const { questions: surveyQuestions } = useQuestions(survey.id);
  const [period, setPeriod] = useState('all');

  const analyticsData = fetchedAnalytics || fallbackAnalyticsData;

  const npsScore = analyticsData.questionAnalytics.q1?.avg
    ? Math.round((analyticsData.questionAnalytics.q1.promoters - analyticsData.questionAnalytics.q1.detractors))
    : 0;

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-50 rounded-lg">
            <BarChart3 className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
            <p className="text-sm text-gray-500">{survey.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            {[
              { value: '7d', label: 'Last 7 days' },
              { value: '30d', label: 'Last 30 days' },
              { value: 'all', label: 'All time' },
            ].map((p) => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  period === p.value ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => console.log('Export report')}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-sm font-medium text-gray-700"
          >
            <Download className="w-4 h-4" /> Export Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <KpiCard title="Total Responses" value="234" icon={Users} trend="up" trendValue="+12%" />
        <KpiCard title="Completion Rate" value="78%" icon={CheckCircle2} trend="up" trendValue="+5%" />
        <KpiCard title="Avg. Time" value="4m 32s" icon={Clock} trend="down" trendValue="-15s" />
        <KpiCard title="NPS Score" value={npsScore} icon={Gauge} trend="up" trendValue="+3" />
        <KpiCard title="Response Rate" value="45%" icon={TrendingUp} trend="up" trendValue="+8%" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <ChartCard title="Responses Over Time">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analyticsData.responseOverTime}>
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#16A34A" strokeWidth={2} dot={{ fill: '#16A34A', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Completion Funnel">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData.completionFunnel} layout="vertical" margin={{ left: 100 }}>
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="stage" tick={{ fontSize: 12 }} width={100} />
              <Tooltip />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {analyticsData.completionFunnel.map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <ChartCard title="Device Breakdown">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={analyticsData.deviceBreakdown}
                dataKey="value"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
              >
                {analyticsData.deviceBreakdown.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(val) => [`${val}%`, 'Share']} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="NPS Distribution">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={analyticsData.npsDistribution}>
              <XAxis dataKey="score" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {analyticsData.npsDistribution.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-2">
            <span className="flex items-center gap-1 text-xs"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Detractors (0-6)</span>
            <span className="flex items-center gap-1 text-xs"><span className="w-2.5 h-2.5 rounded-full bg-yellow-500" /> Passives (7-8)</span>
            <span className="flex items-center gap-1 text-xs"><span className="w-2.5 h-2.5 rounded-full bg-green-500" /> Promoters (9-10)</span>
          </div>
        </ChartCard>

        <ChartCard title="Response Time Distribution">
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={analyticsData.responseTimeDistribution}>
              <XAxis dataKey="time" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#16A34A" fill="#dcfce7" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Question-by-question analysis */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Question Analysis</h2>
        <div className="space-y-4">
          {surveyQuestions.map((q) => {
            const data = analyticsData.questionAnalytics[q.id];
            if (!data) return null;
            if (q.type === 'text_long') {
              return (
                <ChartCard key={q.id} title={`Q${q.order}. ${q.title}`}>
                  <p className="text-sm text-gray-500 mb-2">45 text responses collected</p>
                  <div className="space-y-2">
                    <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">"Excellent event, very well organized!"</div>
                    <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">"Great experience overall, would love more test drive time."</div>
                    <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600">"Perfect venue and amazing vehicle lineup."</div>
                  </div>
                  <button className="mt-3 text-sm text-green-600 hover:text-green-700 font-medium">View all 45 responses →</button>
                </ChartCard>
              );
            }
            return (
              <ChartCard key={q.id} title={`Q${q.order}. ${q.title}`}>
                <QuestionAnalysis question={q} data={data} />
              </ChartCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}
