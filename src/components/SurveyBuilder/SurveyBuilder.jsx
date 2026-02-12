import { useState, useRef } from 'react';
import {
  ArrowLeft,
  Eye,
  Save,
  Send,
  GripVertical,
  Trash2,
  ChevronDown,
  ChevronRight,
  Plus,
  X,
  Type,
  AlignLeft,
  Mail,
  Phone,
  Hash,
  CircleDot,
  CheckSquare,
  ToggleLeft,
  ListOrdered,
  Star,
  Gauge,
  Sliders,
  Smile,
  Grid3X3,
  Calendar,
  Upload,
  Settings,
  FileText,
} from 'lucide-react';
import { QUESTION_TYPES, getQuestionTypeInfo } from '../../data/questionTypes';
import { QuestionRenderer } from '../QuestionTypes';
import StatusBadge from '../common/StatusBadge';

const ICON_MAP = {
  Type, AlignLeft, Mail, Phone, Hash, CircleDot, CheckSquare,
  ChevronDown, ToggleLeft, ListOrdered, Star, Gauge, Sliders, Smile,
  Grid3X3, Calendar, Upload,
};

function getDefaultConfig(type) {
  switch (type) {
    case 'text_short': return { placeholder: 'Enter your answer...' };
    case 'text_long': return { placeholder: 'Type your answer...', maxLength: 500 };
    case 'email': return { placeholder: 'email@example.com' };
    case 'phone': return { placeholder: '+33 1 23 45 67 89' };
    case 'number': return { placeholder: '0' };
    case 'single_choice': return { allowOther: false };
    case 'multiple_choice': return { minSelections: 1, maxSelections: 5 };
    case 'dropdown': return { placeholder: 'Select an option...' };
    case 'yes_no': return {};
    case 'ranking': return {};
    case 'rating_stars': return { min: 1, max: 5, labels: ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'] };
    case 'nps': return { min: 0, max: 10, lowLabel: 'Not at all likely', highLabel: 'Extremely likely' };
    case 'scale': return { min: 1, max: 5, lowLabel: 'Strongly disagree', highLabel: 'Strongly agree' };
    case 'emoji': return { min: 1, max: 5 };
    case 'matrix': return {
      rows: [{ id: 'row_1', label: 'Aspect 1' }, { id: 'row_2', label: 'Aspect 2' }],
      columns: [
        { id: 'col_1', value: 1, label: 'Poor' },
        { id: 'col_2', value: 2, label: 'Fair' },
        { id: 'col_3', value: 3, label: 'Good' },
        { id: 'col_4', value: 4, label: 'Very Good' },
        { id: 'col_5', value: 5, label: 'Excellent' },
      ],
    };
    case 'date': return { placeholder: 'Select a date...' };
    case 'file': return { placeholder: 'Upload a file...' };
    default: return {};
  }
}

function getDefaultOptions(type) {
  if (['single_choice', 'multiple_choice', 'dropdown', 'ranking'].includes(type)) {
    return [
      { id: `opt_${Date.now()}_1`, value: 'option_1', label: 'Option 1' },
      { id: `opt_${Date.now()}_2`, value: 'option_2', label: 'Option 2' },
      { id: `opt_${Date.now()}_3`, value: 'option_3', label: 'Option 3' },
    ];
  }
  return [];
}

export default function SurveyBuilder({ survey, mode, questions: initialQuestions, onBack, onSave, onPublish, onPreview, addToast }) {
  const [surveyData, setSurveyData] = useState({
    name: survey?.name || '',
    description: survey?.description || '',
    status: survey?.status || 'draft',
  });
  const [questionList, setQuestionList] = useState(
    initialQuestions.length > 0 ? initialQuestions : []
  );
  const [selectedQuestionId, setSelectedQuestionId] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState({ TEXT: true, CHOICE: true, RATING: true, ADVANCED: false });
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [configTab, setConfigTab] = useState('content');
  const dragItem = useRef(null);

  const selectedQuestion = questionList.find((q) => q.id === selectedQuestionId);

  const toggleCategory = (cat) => {
    setExpandedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const handleAddQuestion = (type) => {
    const info = getQuestionTypeInfo(type);
    const newQ = {
      id: `q_${Date.now()}`,
      surveyId: survey?.id || 'new',
      type,
      title: `New ${info.label} Question`,
      description: '',
      required: false,
      order: questionList.length + 1,
      options: getDefaultOptions(type),
      config: getDefaultConfig(type),
    };
    setQuestionList((prev) => [...prev, newQ]);
    setSelectedQuestionId(newQ.id);
  };

  const handleDeleteQuestion = (id) => {
    setQuestionList((prev) => prev.filter((q) => q.id !== id));
    if (selectedQuestionId === id) setSelectedQuestionId(null);
  };

  const handleDragStart = (e, index) => {
    dragItem.current = index;
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    const dragIndex = dragItem.current;
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragOverIndex(null);
      return;
    }
    setQuestionList((prev) => {
      const updated = [...prev];
      const [removed] = updated.splice(dragIndex, 1);
      updated.splice(dropIndex, 0, removed);
      return updated;
    });
    setDragOverIndex(null);
    dragItem.current = null;
  };

  const handleToolboxDrop = (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('questionType');
    if (type) handleAddQuestion(type);
    setDragOverIndex(null);
  };

  const updateQuestion = (field, value) => {
    setQuestionList((prev) =>
      prev.map((q) => (q.id === selectedQuestionId ? { ...q, [field]: value } : q))
    );
  };

  const updateQuestionConfig = (field, value) => {
    setQuestionList((prev) =>
      prev.map((q) =>
        q.id === selectedQuestionId ? { ...q, config: { ...q.config, [field]: value } } : q
      )
    );
  };

  const addOption = () => {
    if (!selectedQuestion) return;
    const newOpt = {
      id: `opt_${Date.now()}`,
      value: `option_${selectedQuestion.options.length + 1}`,
      label: `Option ${selectedQuestion.options.length + 1}`,
    };
    updateQuestion('options', [...selectedQuestion.options, newOpt]);
  };

  const updateOption = (optId, label) => {
    if (!selectedQuestion) return;
    updateQuestion(
      'options',
      selectedQuestion.options.map((o) =>
        o.id === optId ? { ...o, label, value: label.toLowerCase().replace(/\s+/g, '_') } : o
      )
    );
  };

  const deleteOption = (optId) => {
    if (!selectedQuestion) return;
    updateQuestion('options', selectedQuestion.options.filter((o) => o.id !== optId));
  };

  const hasOptions = selectedQuestion && ['single_choice', 'multiple_choice', 'dropdown', 'ranking'].includes(selectedQuestion.type);

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <input
              type="text"
              value={surveyData.name}
              onChange={(e) => setSurveyData((p) => ({ ...p, name: e.target.value }))}
              placeholder="Survey name..."
              className="text-lg font-semibold text-gray-900 bg-transparent border-none focus:outline-none focus:ring-0 w-64"
            />
          </div>
          <StatusBadge status={surveyData.status} />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onPreview} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <Eye className="w-4 h-4" /> Preview
          </button>
          <button onClick={onSave} className="flex items-center gap-2 px-4 py-2 text-sm text-green-700 border border-green-300 hover:bg-green-50 rounded-lg transition-colors font-medium">
            <Save className="w-4 h-4" /> Save
          </button>
          <button onClick={onPublish} className="flex items-center gap-2 px-4 py-2 text-sm text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors font-medium">
            <Send className="w-4 h-4" /> Publish
          </button>
        </div>
      </div>

      {/* 3-column layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Toolbox */}
        <div className="w-56 bg-white border-r border-gray-200 overflow-y-auto flex-shrink-0">
          <div className="p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4" /> Questions
            </h3>
            {Object.entries(QUESTION_TYPES).map(([category, types]) => (
              <div key={category} className="mb-2">
                <button
                  onClick={() => toggleCategory(category)}
                  className="w-full flex items-center justify-between py-2 px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:bg-gray-50 rounded"
                >
                  {category}
                  {expandedCategories[category] ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>
                {expandedCategories[category] && (
                  <div className="space-y-0.5 mt-1">
                    {types.map((qt) => {
                      const Icon = ICON_MAP[qt.icon] || FileText;
                      return (
                        <button
                          key={qt.type}
                          draggable
                          onDragStart={(e) => e.dataTransfer.setData('questionType', qt.type)}
                          onClick={() => handleAddQuestion(qt.type)}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:bg-green-50 hover:text-green-700 rounded-lg transition-colors cursor-grab active:cursor-grabbing"
                        >
                          <Icon className="w-4 h-4" />
                          {qt.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Center: Canvas */}
        <div
          className="flex-1 overflow-y-auto p-6"
          onDragOver={(e) => { e.preventDefault(); }}
          onDrop={handleToolboxDrop}
        >
          {/* Survey header */}
          <div className="max-w-3xl mx-auto mb-6">
            <input
              type="text"
              value={surveyData.name}
              onChange={(e) => setSurveyData((p) => ({ ...p, name: e.target.value }))}
              placeholder="Survey Title"
              className="text-2xl font-bold text-gray-900 bg-transparent border-none focus:outline-none w-full mb-2"
            />
            <input
              type="text"
              value={surveyData.description}
              onChange={(e) => setSurveyData((p) => ({ ...p, description: e.target.value }))}
              placeholder="Add a description..."
              className="text-sm text-gray-500 bg-transparent border-none focus:outline-none w-full"
            />
          </div>

          {/* Questions */}
          <div className="max-w-3xl mx-auto space-y-3">
            {questionList.length === 0 && (
              <div
                className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center"
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleToolboxDrop}
              >
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 font-medium">Drag questions here to start building</p>
                <p className="text-sm text-gray-400 mt-1">Or click a question type from the left panel</p>
              </div>
            )}

            {questionList.map((q, index) => {
              const info = getQuestionTypeInfo(q.type);
              const Icon = ICON_MAP[info.icon] || FileText;
              const isSelected = selectedQuestionId === q.id;

              return (
                <div key={q.id}>
                  {dragOverIndex === index && (
                    <div className="h-1 bg-green-500 rounded-full my-1" />
                  )}
                  <div
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={(e) => handleDrop(e, index)}
                    onClick={() => setSelectedQuestionId(q.id)}
                    className={`bg-white rounded-xl border-2 p-4 cursor-pointer transition-all group ${
                      isSelected ? 'border-green-500 shadow-sm' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex items-center gap-1 pt-0.5">
                        <GripVertical className="w-4 h-4 text-gray-300 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity" />
                        <span className="text-xs font-bold text-gray-400 bg-gray-100 w-6 h-6 rounded flex items-center justify-center">
                          {index + 1}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Icon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span className="text-xs text-gray-400">{info.label}</span>
                          {q.required && (
                            <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-medium">Required</span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-gray-900 truncate">{q.title}</p>
                        {q.description && (
                          <p className="text-xs text-gray-400 mt-0.5 truncate">{q.description}</p>
                        )}
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteQuestion(q.id); }}
                        className="p-1 hover:bg-red-50 rounded text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Configuration */}
        <div className="w-80 bg-white border-l border-gray-200 overflow-y-auto flex-shrink-0">
          {!selectedQuestion ? (
            <div className="p-6 text-center mt-20">
              <Settings className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500 font-medium">Select a question to configure</p>
              <p className="text-xs text-gray-400 mt-1">Click on a question in the canvas</p>
            </div>
          ) : (
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-gray-400" />
                  <span className="text-sm font-semibold text-gray-700">Configure</span>
                </div>
                <button onClick={() => setSelectedQuestionId(null)} className="p-1 hover:bg-gray-100 rounded">
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>

              {/* Config tabs */}
              <div className="flex gap-1 mb-4 bg-gray-100 rounded-lg p-1">
                {['content', hasOptions ? 'options' : null, 'validation', 'display'].filter(Boolean).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setConfigTab(tab)}
                    className={`flex-1 px-2 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                      configTab === tab ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Content tab */}
              {configTab === 'content' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-gray-500 block mb-1">Question Text</label>
                    <textarea
                      value={selectedQuestion.title}
                      onChange={(e) => updateQuestion('title', e.target.value)}
                      rows={2}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 block mb-1">Description (optional)</label>
                    <textarea
                      value={selectedQuestion.description}
                      onChange={(e) => updateQuestion('description', e.target.value)}
                      rows={2}
                      placeholder="Add helper text..."
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                    />
                  </div>
                  {selectedQuestion.config?.placeholder !== undefined && (
                    <div>
                      <label className="text-xs font-medium text-gray-500 block mb-1">Placeholder</label>
                      <input
                        type="text"
                        value={selectedQuestion.config.placeholder || ''}
                        onChange={(e) => updateQuestionConfig('placeholder', e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                    </div>
                  )}
                  {/* Preview */}
                  <div>
                    <label className="text-xs font-medium text-gray-500 block mb-2">Preview</label>
                    <div className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                      <QuestionRenderer question={selectedQuestion} value={null} onChange={() => {}} disabled />
                    </div>
                  </div>
                </div>
              )}

              {/* Options tab */}
              {configTab === 'options' && hasOptions && (
                <div className="space-y-3">
                  {selectedQuestion.options.map((opt, i) => (
                    <div key={opt.id} className="flex items-center gap-2">
                      <GripVertical className="w-3.5 h-3.5 text-gray-300 flex-shrink-0" />
                      <input
                        type="text"
                        value={opt.label}
                        onChange={(e) => updateOption(opt.id, e.target.value)}
                        className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                      <button
                        onClick={() => deleteOption(opt.id)}
                        className="p-1 hover:bg-red-50 rounded text-gray-300 hover:text-red-500"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={addOption}
                    className="w-full flex items-center justify-center gap-1 py-2 text-sm text-green-600 hover:bg-green-50 rounded-lg border border-dashed border-green-300 transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Add Option
                  </button>
                  {selectedQuestion.type === 'single_choice' && (
                    <label className="flex items-center gap-2 mt-3">
                      <input
                        type="checkbox"
                        checked={selectedQuestion.config?.allowOther || false}
                        onChange={(e) => updateQuestionConfig('allowOther', e.target.checked)}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      <span className="text-sm text-gray-600">Allow "Other" option</span>
                    </label>
                  )}
                </div>
              )}

              {/* Validation tab */}
              {configTab === 'validation' && (
                <div className="space-y-4">
                  <label className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Required</span>
                    <button
                      onClick={() => updateQuestion('required', !selectedQuestion.required)}
                      className={`w-10 h-6 rounded-full transition-colors ${
                        selectedQuestion.required ? 'bg-green-500' : 'bg-gray-300'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white shadow transform transition-transform mx-1 ${
                        selectedQuestion.required ? 'translate-x-4' : 'translate-x-0'
                      }`} />
                    </button>
                  </label>
                  {selectedQuestion.type === 'multiple_choice' && (
                    <>
                      <div>
                        <label className="text-xs font-medium text-gray-500 block mb-1">Min selections</label>
                        <input
                          type="number"
                          min={0}
                          value={selectedQuestion.config?.minSelections || 0}
                          onChange={(e) => updateQuestionConfig('minSelections', parseInt(e.target.value) || 0)}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-500 block mb-1">Max selections</label>
                        <input
                          type="number"
                          min={1}
                          value={selectedQuestion.config?.maxSelections || selectedQuestion.options.length}
                          onChange={(e) => updateQuestionConfig('maxSelections', parseInt(e.target.value) || 1)}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                      </div>
                    </>
                  )}
                  {['text_short', 'text_long'].includes(selectedQuestion.type) && (
                    <div>
                      <label className="text-xs font-medium text-gray-500 block mb-1">Max length</label>
                      <input
                        type="number"
                        min={1}
                        value={selectedQuestion.config?.maxLength || 500}
                        onChange={(e) => updateQuestionConfig('maxLength', parseInt(e.target.value) || 500)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Display tab */}
              {configTab === 'display' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-gray-500 block mb-1">Layout</label>
                    <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                      {['vertical', 'horizontal', 'grid'].map((layout) => (
                        <button
                          key={layout}
                          onClick={() => updateQuestionConfig('layout', layout)}
                          className={`flex-1 px-2 py-1.5 text-xs font-medium rounded-md capitalize transition-colors ${
                            (selectedQuestion.config?.layout || 'vertical') === layout
                              ? 'bg-white text-gray-900 shadow-sm'
                              : 'text-gray-500'
                          }`}
                        >
                          {layout}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
