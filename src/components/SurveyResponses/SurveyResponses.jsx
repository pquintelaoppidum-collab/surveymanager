import { useState, useMemo } from 'react';
import {
  MessageSquare,
  Download,
  Search,
  X,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Smartphone,
  Monitor,
  Tablet,
  Clock,
  User,
  Mail,
  Calendar,
  Star,
  CheckCircle2,
  Users,
  Timer,
  Award,
  ChevronDown,
} from 'lucide-react';
import { useResponses, useQuestions } from '../../hooks/useSurveys';
import StatusBadge from '../common/StatusBadge';
import KpiCard from '../common/KpiCard';

const deviceIcons = { mobile: Smartphone, desktop: Monitor, tablet: Tablet };

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

function ResponseDetail({ response, onClose }) {
  const getAnswerDisplay = (answer, question) => {
    if (!question) return String(answer.value);
    switch (question.type) {
      case 'nps':
        return (
          <div className="flex items-center gap-2">
            <span className={`text-2xl font-bold ${answer.value >= 9 ? 'text-green-600' : answer.value >= 7 ? 'text-orange-500' : 'text-red-500'}`}>
              {answer.value}
            </span>
            <span className="text-sm text-gray-400">/10</span>
          </div>
        );
      case 'rating_stars':
        return (
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className={`w-5 h-5 ${i < answer.value ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
            ))}
            <span className="ml-2 text-sm text-gray-500">{answer.value}/5</span>
          </div>
        );
      case 'single_choice':
      case 'dropdown': {
        const opt = question.options.find((o) => o.value === answer.value);
        return <span className="inline-block px-2 py-1 bg-green-50 text-green-700 rounded-md text-sm">{opt?.label || answer.value}</span>;
      }
      case 'multiple_choice': {
        const vals = Array.isArray(answer.value) ? answer.value : [];
        return (
          <div className="flex flex-wrap gap-1">
            {vals.map((v) => {
              const opt = question.options.find((o) => o.value === v);
              return <span key={v} className="px-2 py-1 bg-green-50 text-green-700 rounded-md text-xs">{opt?.label || v}</span>;
            })}
          </div>
        );
      }
      case 'yes_no':
        return (
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${answer.value ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {answer.value ? 'Yes' : 'No'}
          </span>
        );
      case 'matrix': {
        const matrixVal = answer.value || {};
        return (
          <div className="space-y-1">
            {(question.config?.rows || []).map((row) => (
              <div key={row.id} className="flex items-center gap-2 text-sm">
                <span className="text-gray-500 w-24">{row.label}:</span>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }, (_, i) => (
                    <div key={i} className={`w-5 h-5 rounded text-[10px] flex items-center justify-center ${i + 1 <= (matrixVal[row.id] || 0) ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                      {i + 1}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );
      }
      default:
        return <p className="text-sm text-gray-700">{String(answer.value)}</p>;
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[450px] bg-white shadow-2xl z-50 flex flex-col border-l border-gray-200">
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div>
          <h3 className="font-semibold text-gray-900">Response #{response.id.split('_')[1]}</h3>
          <StatusBadge status={response.status} />
        </div>
        <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
          <X className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Participant info */}
        <div className="bg-gray-50 rounded-xl p-4 space-y-3">
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Participant</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <User className="w-4 h-4 text-gray-400" />
              <span className="text-gray-700">{response.participantName}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Mail className="w-4 h-4 text-gray-400" />
              <span className="text-gray-700">{response.participantEmail}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              {(() => { const DIcon = deviceIcons[response.device] || Monitor; return <DIcon className="w-4 h-4 text-gray-400" />; })()}
              <span className="text-gray-700 capitalize">{response.device}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-gray-700">{formatDuration(response.duration)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-gray-700">{new Date(response.startedAt).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Answers */}
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Answers</h4>
          <div className="space-y-4">
            {response.answers.map((answer) => {
              const question = surveyQuestions.find((q) => q.id === answer.questionId);
              return (
                <div key={answer.questionId} className="bg-white border border-gray-200 rounded-xl p-4">
                  <p className="text-xs text-gray-400 mb-1">Q{question?.order || '?'}</p>
                  <p className="text-sm font-medium text-gray-900 mb-2">{question?.title || 'Unknown question'}</p>
                  {getAnswerDisplay(answer, question)}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SurveyResponses({ survey, addToast }) {
  const { responses: allResponses, loading: responsesLoading, remove: removeResponse } = useResponses(survey.id);
  const { questions: surveyQuestions } = useQuestions(survey.id);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deviceFilter, setDeviceFilter] = useState('all');
  const [selectedResponse, setSelectedResponse] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [exportOpen, setExportOpen] = useState(false);
  const perPage = 10;

  const filtered = useMemo(() => {
    let result = [...allResponses];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter((r) => r.participantName.toLowerCase().includes(q) || r.participantEmail.toLowerCase().includes(q));
    }
    if (statusFilter !== 'all') result = result.filter((r) => r.status === statusFilter);
    if (deviceFilter !== 'all') result = result.filter((r) => r.device === deviceFilter);
    return result;
  }, [survey.id, searchQuery, statusFilter, deviceFilter]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const kpis = useMemo(() => {
    const all = allResponses;
    const completed = all.filter((r) => r.status === 'completed');
    const avgDuration = completed.length > 0 ? Math.round(completed.reduce((s, r) => s + r.duration, 0) / completed.length) : 0;
    const avgScore = completed.length > 0 ? Math.round(completed.reduce((s, r) => s + r.score, 0) / completed.length) : 0;
    return {
      total: all.length,
      completed: completed.length,
      completionPct: all.length > 0 ? Math.round((completed.length / all.length) * 100) : 0,
      avgDuration,
      avgScore,
    };
  }, [survey.id]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === paginated.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginated.map((r) => r.id));
    }
  };

  const handleExport = (format) => {
    console.log(`Exporting ${filtered.length} responses as ${format}`);
    addToast(`Export as ${format.toUpperCase()} started`);
    setExportOpen(false);
  };

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-50 rounded-lg">
            <MessageSquare className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Responses</h1>
            <p className="text-sm text-gray-500">{survey.name}</p>
          </div>
          <span className="ml-2 px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">{filtered.length} responses</span>
        </div>
        <div className="relative">
          <button
            onClick={() => setExportOpen(!exportOpen)}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors"
          >
            <Download className="w-4 h-4" /> Export <ChevronDown className="w-3.5 h-3.5" />
          </button>
          {exportOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setExportOpen(false)} />
              <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-20">
                <button onClick={() => handleExport('csv')} className="w-full px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-50">CSV</button>
                <button onClick={() => handleExport('excel')} className="w-full px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-50">Excel</button>
                <button onClick={() => handleExport('pdf')} className="w-full px-4 py-2 text-sm text-left text-gray-700 hover:bg-gray-50">PDF</button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard title="Total" value={kpis.total} icon={Users} />
        <KpiCard title="Completed" value={`${kpis.completed} (${kpis.completionPct}%)`} icon={CheckCircle2} trend="up" trendValue="+8%" />
        <KpiCard title="Avg. Duration" value={formatDuration(kpis.avgDuration)} icon={Timer} />
        <KpiCard title="Avg. Score" value={`${kpis.avgScore}/100`} icon={Award} trend="up" trendValue="+3pts" />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 mb-6">
        <div className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search respondents..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            {['all', 'completed', 'in_progress', 'abandoned'].map((s) => (
              <button
                key={s}
                onClick={() => { setStatusFilter(s); setCurrentPage(1); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize ${
                  statusFilter === s ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {s === 'in_progress' ? 'In Progress' : s}
              </button>
            ))}
          </div>
          <select
            value={deviceFilter}
            onChange={(e) => { setDeviceFilter(e.target.value); setCurrentPage(1); }}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Devices</option>
            <option value="mobile">Mobile</option>
            <option value="desktop">Desktop</option>
            <option value="tablet">Tablet</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-t border-gray-200 bg-gray-50">
                <th className="px-4 py-3 w-10">
                  <input type="checkbox" checked={paginated.length > 0 && selectedIds.length === paginated.length} onChange={toggleSelectAll} className="rounded border-gray-300 text-green-600 focus:ring-green-500" />
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Respondent</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Started</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Duration</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Score</th>
                <th className="px-4 py-3 w-20" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center">
                    <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">No responses yet</p>
                    <p className="text-sm text-gray-400 mt-1">Responses will appear here once participants submit</p>
                  </td>
                </tr>
              ) : (
                paginated.map((resp) => {
                  const DIcon = deviceIcons[resp.device] || Monitor;
                  return (
                    <tr key={resp.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <input type="checkbox" checked={selectedIds.includes(resp.id)} onChange={() => toggleSelect(resp.id)} className="rounded border-gray-300 text-green-600 focus:ring-green-500" />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                            <DIcon className="w-4 h-4 text-gray-400" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{resp.participantName}</p>
                            <p className="text-xs text-gray-400">{resp.participantEmail}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={resp.status} /></td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-sm text-gray-500">{new Date(resp.startedAt).toLocaleDateString()}</span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <span className="text-sm text-gray-500">{formatDuration(resp.duration)}</span>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <span className={`text-sm font-medium ${resp.score >= 80 ? 'text-green-600' : resp.score >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {resp.score}/100
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setSelectedResponse(resp)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600" title="View">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button onClick={async () => { try { await removeResponse(resp.id); addToast('Response deleted'); } catch { addToast('Error deleting', 'error'); } }} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-sm text-gray-500">
              Showing {(currentPage - 1) * perPage + 1}-{Math.min(currentPage * perPage, filtered.length)} of {filtered.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bulk actions */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white rounded-xl shadow-2xl px-6 py-3 flex items-center gap-4 z-40">
          <span className="text-sm font-medium">{selectedIds.length} selected</span>
          <div className="w-px h-5 bg-gray-600" />
          <button onClick={() => { handleExport('csv'); setSelectedIds([]); }} className="flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-gray-800 rounded-lg">
            <Download className="w-4 h-4" /> Export
          </button>
          <button onClick={() => { addToast(`${selectedIds.length} responses deleted`, 'error'); setSelectedIds([]); }} className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-400 hover:bg-gray-800 rounded-lg">
            <Trash2 className="w-4 h-4" /> Delete
          </button>
          <button onClick={() => setSelectedIds([])} className="ml-2 p-1 hover:bg-gray-800 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Response detail slide-over */}
      {selectedResponse && (
        <>
          <div className="fixed inset-0 bg-black/30 z-40" onClick={() => setSelectedResponse(null)} />
          <ResponseDetail response={selectedResponse} onClose={() => setSelectedResponse(null)} />
        </>
      )}
    </div>
  );
}
