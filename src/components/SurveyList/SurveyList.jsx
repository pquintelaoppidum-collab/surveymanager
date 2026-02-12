import { useState, useMemo } from 'react';
import {
  ClipboardList,
  Plus,
  Search,
  MoreHorizontal,
  Eye,
  Edit3,
  Copy,
  ExternalLink,
  Share2,
  Download,
  Trash2,
  PauseCircle,
  PlayCircle,
  ChevronUp,
  ChevronDown,
  X,
  FileText,
  Users,
  BarChart3,
  CheckCircle2,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Smartphone,
  Monitor,
  Tablet,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import KpiCard from '../common/KpiCard';

const STATUS_FILTERS = ['all', 'draft', 'active', 'paused', 'closed'];
const PER_PAGE_OPTIONS = [5, 10, 20];

function formatTimeAgo(dateStr) {
  const date = new Date(dateStr);
  const now = new Date('2025-06-15T12:00:00Z');
  const diff = now - date;
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function SurveyList({ surveys: surveysProp = [], loading, onCreateSurvey, onEditSurvey, onViewResponses, onViewAnalytics, onPreview, onDeleteSurvey, addToast }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [eventFilter, setEventFilter] = useState('all');
  const [sortField, setSortField] = useState('updatedAt');
  const [sortDir, setSortDir] = useState('desc');
  const [selectedIds, setSelectedIds] = useState([]);
  const [actionMenuId, setActionMenuId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const events = useMemo(() => {
    const names = [...new Set(surveysProp.map((s) => s.eventName))];
    return names;
  }, []);

  const filtered = useMemo(() => {
    let result = [...surveysProp];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.reference.toLowerCase().includes(q) ||
          s.eventName.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter((s) => s.status === statusFilter);
    }

    if (eventFilter !== 'all') {
      result = result.filter((s) => s.eventName === eventFilter);
    }

    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [searchQuery, statusFilter, eventFilter, sortField, sortDir]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const kpis = useMemo(() => {
    const total = surveysProp.length;
    const active = surveysProp.filter((s) => s.status === 'active').length;
    const totalResponses = surveysProp.reduce((sum, s) => sum + s.responsesCount, 0);
    const avgCompletion = Math.round(
      surveysProp.filter((s) => s.responsesCount > 0).reduce((sum, s) => sum + s.completionRate, 0) /
        Math.max(surveysProp.filter((s) => s.responsesCount > 0).length, 1)
    );
    return { total, active, totalResponses, avgCompletion };
  }, []);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === paginated.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginated.map((s) => s.id));
    }
  };

  const activeFilters = [];
  if (statusFilter !== 'all') activeFilters.push({ key: 'status', label: `Status: ${statusFilter}` });
  if (eventFilter !== 'all') activeFilters.push({ key: 'event', label: `Event: ${eventFilter}` });

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ArrowUpDown className="w-3.5 h-3.5 text-gray-300" />;
    return sortDir === 'asc' ? (
      <ChevronUp className="w-3.5 h-3.5 text-green-600" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 text-green-600" />
    );
  };

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-50 rounded-lg">
            <ClipboardList className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Survey Manager</h1>
            <p className="text-sm text-gray-500">Create and manage your event surveys</p>
          </div>
        </div>
        <button
          onClick={onCreateSurvey}
          className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          Create Survey
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard title="Total Surveys" value={kpis.total} icon={FileText} trend="up" trendValue="+2 this month" />
        <KpiCard title="Active" value={kpis.active} icon={PlayCircle} trend="up" trendValue="+1 this week" />
        <KpiCard title="Total Responses" value={kpis.totalResponses.toLocaleString()} icon={Users} trend="up" trendValue="+12%" />
        <KpiCard title="Avg. Completion" value={`${kpis.avgCompletion}%`} icon={CheckCircle2} trend="up" trendValue="+5%" />
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-gray-200 mb-6">
        <div className="p-4 flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search surveys..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                onClick={() => { setStatusFilter(s); setCurrentPage(1); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize ${
                  statusFilter === s ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Event filter */}
          <select
            value={eventFilter}
            onChange={(e) => { setEventFilter(e.target.value); setCurrentPage(1); }}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Events</option>
            {events.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
        </div>

        {/* Active filters */}
        {activeFilters.length > 0 && (
          <div className="px-4 pb-3 flex items-center gap-2">
            <span className="text-xs text-gray-500">Active filters:</span>
            {activeFilters.map((f) => (
              <span key={f.key} className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded-md text-xs">
                {f.label}
                <button
                  onClick={() => {
                    if (f.key === 'status') setStatusFilter('all');
                    if (f.key === 'event') setEventFilter('all');
                  }}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-t border-gray-200 bg-gray-50">
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    checked={paginated.length > 0 && selectedIds.length === paginated.length}
                    onChange={toggleSelectAll}
                    className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                </th>
                <th className="px-4 py-3 text-left">
                  <button onClick={() => handleSort('name')} className="flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Name <SortIcon field="name" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left hidden lg:table-cell">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Reference</span>
                </th>
                <th className="px-4 py-3 text-left hidden md:table-cell">
                  <button onClick={() => handleSort('eventName')} className="flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Event <SortIcon field="eventName" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left">
                  <button onClick={() => handleSort('status')} className="flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Status <SortIcon field="status" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left hidden sm:table-cell">
                  <button onClick={() => handleSort('responsesCount')} className="flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Responses <SortIcon field="responsesCount" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left hidden lg:table-cell">
                  <button onClick={() => handleSort('completionRate')} className="flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Completion <SortIcon field="completionRate" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left hidden xl:table-cell">
                  <button onClick={() => handleSort('updatedAt')} className="flex items-center gap-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Updated <SortIcon field="updatedAt" />
                  </button>
                </th>
                <th className="px-4 py-3 w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <ClipboardList className="w-12 h-12 text-gray-300" />
                      <p className="text-gray-500 font-medium">No surveys found</p>
                      <p className="text-sm text-gray-400">Try adjusting your filters or create a new survey</p>
                      <button
                        onClick={onCreateSurvey}
                        className="mt-2 flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium"
                      >
                        <Plus className="w-4 h-4" /> Create Survey
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginated.map((survey) => (
                  <tr key={survey.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(survey.id)}
                        onChange={() => toggleSelect(survey.id)}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => onEditSurvey(survey)}
                        className="text-sm font-medium text-gray-900 hover:text-green-600 transition-colors text-left"
                      >
                        {survey.name}
                      </button>
                      <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                        {survey.languages.map((l) => (
                          <span key={l} className="uppercase bg-gray-100 px-1 rounded text-[10px]">{l}</span>
                        ))}
                        {survey.isAnonymous && <span className="bg-purple-100 text-purple-700 px-1 rounded text-[10px]">Anonymous</span>}
                      </p>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="text-xs text-gray-400 font-mono">{survey.reference}</span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-sm text-gray-600">{survey.eventName}</span>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={survey.status} />
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <div className="flex flex-col gap-1">
                        <span className="text-sm text-gray-900">{survey.responsesCount}/{survey.responsesLimit}</span>
                        <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-500 rounded-full"
                            style={{ width: `${(survey.responsesCount / survey.responsesLimit) * 100}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className={`text-sm font-medium ${
                        survey.completionRate >= 75 ? 'text-green-600' : survey.completionRate >= 50 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {survey.completionRate}%
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden xl:table-cell">
                      <span className="text-xs text-gray-500">{formatTimeAgo(survey.updatedAt)}</span>
                    </td>
                    <td className="px-4 py-3 relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActionMenuId(actionMenuId === survey.id ? null : survey.id);
                        }}
                        className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>

                      {actionMenuId === survey.id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setActionMenuId(null)} />
                          <div className="absolute right-4 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                            <button onClick={() => { onViewResponses(survey); setActionMenuId(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                              <Eye className="w-4 h-4" /> View Results
                            </button>
                            <button onClick={() => { onEditSurvey(survey); setActionMenuId(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                              <Edit3 className="w-4 h-4" /> Edit
                            </button>
                            <button onClick={() => { addToast('Survey duplicated'); setActionMenuId(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                              <Copy className="w-4 h-4" /> Duplicate
                            </button>
                            <button onClick={() => { onPreview(survey); setActionMenuId(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                              <ExternalLink className="w-4 h-4" /> Preview
                            </button>
                            <button onClick={() => { addToast('Link copied to clipboard'); setActionMenuId(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                              <Share2 className="w-4 h-4" /> Share Link
                            </button>
                            <button onClick={() => { addToast('Export started'); setActionMenuId(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                              <Download className="w-4 h-4" /> Export
                            </button>
                            <button onClick={() => { onViewAnalytics(survey); setActionMenuId(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">
                              <BarChart3 className="w-4 h-4" /> Analytics
                            </button>
                            <div className="border-t border-gray-100 my-1" />
                            {survey.status === 'active' ? (
                              <button onClick={() => { addToast('Survey paused'); setActionMenuId(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-orange-600 hover:bg-orange-50">
                                <PauseCircle className="w-4 h-4" /> Pause
                              </button>
                            ) : survey.status === 'paused' ? (
                              <button onClick={() => { addToast('Survey resumed'); setActionMenuId(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-green-600 hover:bg-green-50">
                                <PlayCircle className="w-4 h-4" /> Resume
                              </button>
                            ) : null}
                            <button onClick={async () => { if (onDeleteSurvey) { try { await onDeleteSurvey(survey.id); addToast('Survey deleted'); } catch { addToast('Error deleting survey', 'error'); } } else { addToast('Survey deleted', 'error'); } setActionMenuId(null); }} className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                              <Trash2 className="w-4 h-4" /> Delete
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span>Showing {(currentPage - 1) * perPage + 1}-{Math.min(currentPage * perPage, filtered.length)} of {filtered.length}</span>
              <select
                value={perPage}
                onChange={(e) => { setPerPage(Number(e.target.value)); setCurrentPage(1); }}
                className="px-2 py-1 border border-gray-200 rounded text-sm"
              >
                {PER_PAGE_OPTIONS.map((n) => (
                  <option key={n} value={n}>{n} per page</option>
                ))}
              </select>
            </div>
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

      {/* Bulk actions bar */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white rounded-xl shadow-2xl px-6 py-3 flex items-center gap-4 z-50">
          <span className="text-sm font-medium">{selectedIds.length} selected</span>
          <div className="w-px h-5 bg-gray-600" />
          <button
            onClick={() => { addToast('Export started'); setSelectedIds([]); }}
            className="flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-gray-800 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" /> Export
          </button>
          <button
            onClick={() => { addToast(`${selectedIds.length} surveys deleted`, 'error'); setSelectedIds([]); }}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </button>
          <button onClick={() => setSelectedIds([])} className="ml-2 p-1 hover:bg-gray-800 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
