import { useState, useCallback } from 'react';
import {
  ClipboardList,
  PenTool,
  MessageSquare,
  BarChart3,
  LayoutTemplate,
  Settings,
  Menu,
  X,
  CheckCircle,
  AlertCircle,
  Info,
  Database,
} from 'lucide-react';
import SurveyList from './components/SurveyList/SurveyList';
import SurveyBuilder from './components/SurveyBuilder/SurveyBuilder';
import SurveyPreview from './components/SurveyPreview/SurveyPreview';
import SurveyResponses from './components/SurveyResponses/SurveyResponses';
import SurveyAnalytics from './components/SurveyAnalytics/SurveyAnalytics';
import { useSurveys, useQuestions } from './hooks/useSurveys';
import { isSupabaseConfigured } from './lib/supabase';

const TABS = [
  { id: 'list', label: 'Surveys', icon: ClipboardList },
  { id: 'builder', label: 'Builder', icon: PenTool },
  { id: 'responses', label: 'Responses', icon: MessageSquare },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export default function App() {
  const { surveys, loading: surveysLoading, reload: reloadSurveys, remove: removeSurvey, update: updateSurveyData } = useSurveys();
  const [activeTab, setActiveTab] = useState('list');
  const [selectedSurvey, setSelectedSurvey] = useState(null);
  const [editorMode, setEditorMode] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const currentSurvey = selectedSurvey || surveys[0] || null;
  const { questions, loading: questionsLoading, save: saveQuestions } = useQuestions(currentSurvey?.id);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  const handleCreateSurvey = () => {
    setSelectedSurvey(null);
    setEditorMode('create');
    setActiveTab('builder');
  };

  const handleEditSurvey = (survey) => {
    setSelectedSurvey(survey);
    setEditorMode('edit');
    setActiveTab('builder');
  };

  const handleViewResponses = (survey) => {
    setSelectedSurvey(survey);
    setActiveTab('responses');
  };

  const handleViewAnalytics = (survey) => {
    setSelectedSurvey(survey);
    setActiveTab('analytics');
  };

  const handlePreview = (survey) => {
    setSelectedSurvey(survey);
    setShowPreview(true);
  };

  const handleBackToList = () => {
    setActiveTab('list');
    setEditorMode(null);
  };

  const handleSave = async () => {
    addToast('Survey saved successfully');
  };

  const handlePublish = async () => {
    if (currentSurvey) {
      try {
        await updateSurveyData(currentSurvey.id, { status: 'active' });
        addToast('Survey published successfully');
      } catch {
        addToast('Error publishing survey', 'error');
      }
    }
  };

  const toastIcons = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
  };

  const toastColors = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  if (showPreview && currentSurvey) {
    return (
      <SurveyPreview
        survey={currentSurvey}
        questions={questions}
        mode="preview"
        onClose={() => setShowPreview(false)}
      />
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 flex flex-col transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center gap-3 px-5 border-b border-gray-200">
          <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">JLR</span>
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">JLR Events</p>
            <p className="text-xs text-gray-500">Survey Manager</p>
          </div>
          <button className="lg:hidden ml-auto text-gray-400" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-green-50 text-green-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-green-600' : 'text-gray-400'}`} />
                {tab.label}
              </button>
            );
          })}

          <div className="border-t border-gray-200 my-3" />

          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors">
            <LayoutTemplate className="w-5 h-5 text-gray-400" />
            Templates
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors">
            <Settings className="w-5 h-5 text-gray-400" />
            Settings
          </button>
        </nav>

        {/* Connection status */}
        <div className="px-4 py-2 border-t border-gray-200">
          <div className="flex items-center gap-2 text-xs">
            <Database className="w-3.5 h-3.5" />
            {isSupabaseConfigured() ? (
              <span className="text-green-600">Supabase connected</span>
            ) : (
              <span className="text-orange-500">Mock data (no .env)</span>
            )}
          </div>
        </div>

        {/* User info */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-green-700 font-medium text-xs">AD</span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Admin User</p>
              <p className="text-xs text-gray-500">admin@jlr.com</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="lg:hidden h-14 bg-white border-b border-gray-200 flex items-center px-4">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-500 hover:text-gray-700">
            <Menu className="w-6 h-6" />
          </button>
          <div className="ml-3 flex items-center gap-2">
            <div className="w-6 h-6 bg-green-600 rounded flex items-center justify-center">
              <span className="text-white font-bold text-[10px]">JLR</span>
            </div>
            <span className="font-semibold text-gray-900 text-sm">Survey Manager</span>
          </div>
        </header>

        {/* Content area */}
        <main className="flex-1 overflow-y-auto">
          {activeTab === 'list' && (
            <SurveyList
              surveys={surveys}
              loading={surveysLoading}
              onCreateSurvey={handleCreateSurvey}
              onEditSurvey={handleEditSurvey}
              onViewResponses={handleViewResponses}
              onViewAnalytics={handleViewAnalytics}
              onPreview={handlePreview}
              onDeleteSurvey={removeSurvey}
              addToast={addToast}
            />
          )}
          {activeTab === 'builder' && (
            <SurveyBuilder
              survey={currentSurvey}
              mode={editorMode}
              questions={questions}
              onBack={handleBackToList}
              onSave={handleSave}
              onPublish={handlePublish}
              onPreview={() => handlePreview(currentSurvey)}
              addToast={addToast}
            />
          )}
          {activeTab === 'responses' && currentSurvey && (
            <SurveyResponses
              survey={currentSurvey}
              addToast={addToast}
            />
          )}
          {activeTab === 'analytics' && currentSurvey && (
            <SurveyAnalytics
              survey={currentSurvey}
            />
          )}
        </main>
      </div>

      {/* Toast notifications */}
      <div className="fixed top-4 right-4 z-[100] space-y-2">
        {toasts.map((toast) => {
          const ToastIcon = toastIcons[toast.type] || CheckCircle;
          return (
            <div
              key={toast.id}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg animate-[slideIn_0.3s_ease-out] ${toastColors[toast.type] || toastColors.success}`}
            >
              <ToastIcon className="w-4 h-4" />
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
