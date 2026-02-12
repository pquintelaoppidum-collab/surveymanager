import { supabase, isSupabaseConfigured } from './supabase';
import {
  surveys as mockSurveys,
  questions as mockQuestions,
  responses as mockResponses,
  templates as mockTemplates,
  analyticsData as mockAnalyticsData,
} from '../data/mockData';

// ============================================================
// Helper: converts snake_case DB rows to camelCase JS objects
// ============================================================
function toCamel(row) {
  if (!row) return null;
  return {
    id: row.id,
    reference: row.reference,
    name: row.name,
    description: row.description,
    status: row.status,
    eventName: row.event_name,
    eventId: row.event_id,
    responsesCount: row.responses_count,
    responsesLimit: row.responses_limit,
    completionRate: Number(row.completion_rate),
    languages: row.languages,
    isAnonymous: row.is_anonymous,
    startDate: row.start_date,
    endDate: row.end_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function questionToCamel(row) {
  if (!row) return null;
  return {
    id: row.id,
    surveyId: row.survey_id,
    type: row.type,
    title: row.title,
    description: row.description,
    required: row.required,
    order: row.sort_order,
    options: row.options || [],
    config: row.config || {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function responseToCamel(row) {
  if (!row) return null;
  return {
    id: row.id,
    surveyId: row.survey_id,
    participantName: row.participant_name,
    participantEmail: row.participant_email,
    status: row.status,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    duration: row.duration,
    score: row.score,
    device: row.device,
    language: row.language,
    answers: row.response_answers
      ? row.response_answers.map((a) => ({
          questionId: a.question_id,
          value: a.value,
        }))
      : [],
  };
}

function templateToCamel(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    questionCount: row.question_count,
    category: row.category,
    icon: row.icon,
  };
}

// ============================================================
// SURVEYS
// ============================================================
export async function fetchSurveys() {
  if (!isSupabaseConfigured()) return mockSurveys;

  const { data, error } = await supabase
    .from('surveys')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('fetchSurveys error:', error);
    return mockSurveys;
  }
  return data.map(toCamel);
}

export async function fetchSurveyById(id) {
  if (!isSupabaseConfigured()) return mockSurveys.find((s) => s.id === id) || null;

  const { data, error } = await supabase
    .from('surveys')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('fetchSurveyById error:', error);
    return null;
  }
  return toCamel(data);
}

export async function createSurvey(survey) {
  if (!isSupabaseConfigured()) return { ...survey, id: `srv_${Date.now()}` };

  const { data, error } = await supabase
    .from('surveys')
    .insert({
      reference: survey.reference,
      name: survey.name,
      description: survey.description || '',
      status: survey.status || 'draft',
      event_name: survey.eventName || '',
      event_id: survey.eventId || '',
      responses_limit: survey.responsesLimit || 500,
      languages: survey.languages || ['en'],
      is_anonymous: survey.isAnonymous || false,
      start_date: survey.startDate || null,
      end_date: survey.endDate || null,
    })
    .select()
    .single();

  if (error) {
    console.error('createSurvey error:', error);
    throw error;
  }
  return toCamel(data);
}

export async function updateSurvey(id, updates) {
  if (!isSupabaseConfigured()) return { id, ...updates };

  const payload = {};
  if (updates.name !== undefined) payload.name = updates.name;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.eventName !== undefined) payload.event_name = updates.eventName;
  if (updates.responsesLimit !== undefined) payload.responses_limit = updates.responsesLimit;
  if (updates.languages !== undefined) payload.languages = updates.languages;
  if (updates.isAnonymous !== undefined) payload.is_anonymous = updates.isAnonymous;
  if (updates.startDate !== undefined) payload.start_date = updates.startDate;
  if (updates.endDate !== undefined) payload.end_date = updates.endDate;

  const { data, error } = await supabase
    .from('surveys')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('updateSurvey error:', error);
    throw error;
  }
  return toCamel(data);
}

export async function deleteSurvey(id) {
  if (!isSupabaseConfigured()) return true;

  const { error } = await supabase.from('surveys').delete().eq('id', id);
  if (error) {
    console.error('deleteSurvey error:', error);
    throw error;
  }
  return true;
}

// ============================================================
// QUESTIONS
// ============================================================
export async function fetchQuestions(surveyId) {
  if (!isSupabaseConfigured()) return mockQuestions.filter((q) => q.surveyId === surveyId);

  const { data, error } = await supabase
    .from('questions')
    .select('*')
    .eq('survey_id', surveyId)
    .order('sort_order', { ascending: true });

  if (error) {
    console.error('fetchQuestions error:', error);
    return mockQuestions.filter((q) => q.surveyId === surveyId);
  }
  return data.map(questionToCamel);
}

export async function saveQuestions(surveyId, questionList) {
  if (!isSupabaseConfigured()) return questionList;

  // Delete existing questions for this survey
  await supabase.from('questions').delete().eq('survey_id', surveyId);

  if (questionList.length === 0) return [];

  const rows = questionList.map((q, index) => ({
    id: q.id.startsWith('q_') ? undefined : q.id, // keep UUID ids, let DB generate for new ones
    survey_id: surveyId,
    type: q.type,
    title: q.title,
    description: q.description || '',
    required: q.required || false,
    sort_order: index + 1,
    options: q.options || [],
    config: q.config || {},
  }));

  const { data, error } = await supabase
    .from('questions')
    .insert(rows)
    .select();

  if (error) {
    console.error('saveQuestions error:', error);
    throw error;
  }
  return data.map(questionToCamel);
}

// ============================================================
// RESPONSES
// ============================================================
export async function fetchResponses(surveyId) {
  if (!isSupabaseConfigured()) return mockResponses.filter((r) => r.surveyId === surveyId);

  const { data, error } = await supabase
    .from('responses')
    .select('*, response_answers(*)')
    .eq('survey_id', surveyId)
    .order('started_at', { ascending: false });

  if (error) {
    console.error('fetchResponses error:', error);
    return mockResponses.filter((r) => r.surveyId === surveyId);
  }
  return data.map(responseToCamel);
}

export async function deleteResponse(id) {
  if (!isSupabaseConfigured()) return true;

  const { error } = await supabase.from('responses').delete().eq('id', id);
  if (error) {
    console.error('deleteResponse error:', error);
    throw error;
  }
  return true;
}

// ============================================================
// TEMPLATES
// ============================================================
export async function fetchTemplates() {
  if (!isSupabaseConfigured()) return mockTemplates;

  const { data, error } = await supabase
    .from('templates')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('fetchTemplates error:', error);
    return mockTemplates;
  }
  return data.map(templateToCamel);
}

// ============================================================
// ANALYTICS (computed from responses + answers)
// ============================================================
export async function fetchAnalytics(surveyId) {
  if (!isSupabaseConfigured()) return mockAnalyticsData;

  // Fetch responses with answers for this survey
  const { data: responsesData, error } = await supabase
    .from('responses')
    .select('*, response_answers(*)')
    .eq('survey_id', surveyId);

  if (error || !responsesData || responsesData.length === 0) {
    console.error('fetchAnalytics error:', error);
    return mockAnalyticsData;
  }

  // Fetch questions for this survey
  const { data: questionsData } = await supabase
    .from('questions')
    .select('*')
    .eq('survey_id', surveyId)
    .order('sort_order');

  const questions = (questionsData || []).map(questionToCamel);
  const responses = responsesData.map(responseToCamel);

  return computeAnalytics(responses, questions);
}

function computeAnalytics(responses, questions) {
  // Response over time
  const dateCounts = {};
  responses.forEach((r) => {
    const date = new Date(r.startedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    dateCounts[date] = (dateCounts[date] || 0) + 1;
  });
  const responseOverTime = Object.entries(dateCounts).map(([date, count]) => ({ date, count }));

  // Device breakdown
  const deviceCounts = { Mobile: 0, Desktop: 0, Tablet: 0 };
  responses.forEach((r) => {
    const key = r.device === 'mobile' ? 'Mobile' : r.device === 'tablet' ? 'Tablet' : 'Desktop';
    deviceCounts[key]++;
  });
  const total = responses.length || 1;
  const deviceBreakdown = [
    { name: 'Mobile', value: Math.round((deviceCounts.Mobile / total) * 100), color: '#16A34A' },
    { name: 'Desktop', value: Math.round((deviceCounts.Desktop / total) * 100), color: '#3B82F6' },
    { name: 'Tablet', value: Math.round((deviceCounts.Tablet / total) * 100), color: '#F59E0B' },
  ];

  // Completion funnel
  const started = responses.length;
  const completed = responses.filter((r) => r.status === 'completed').length;
  const completionFunnel = [
    { stage: 'Started', count: started, fill: '#16A34A' },
    { stage: 'Submitted', count: completed, fill: '#86efac' },
  ];

  // Question analytics (simplified)
  const questionAnalytics = {};
  questions.forEach((q) => {
    const answers = responses.flatMap((r) => r.answers.filter((a) => a.questionId === q.id));
    if (answers.length === 0) return;

    if (q.type === 'nps') {
      const values = answers.map((a) => Number(a.value)).filter((v) => !isNaN(v));
      const avg = values.length > 0 ? +(values.reduce((s, v) => s + v, 0) / values.length).toFixed(1) : 0;
      const promoters = Math.round((values.filter((v) => v >= 9).length / values.length) * 100);
      const detractors = Math.round((values.filter((v) => v <= 6).length / values.length) * 100);
      const passives = 100 - promoters - detractors;
      questionAnalytics[q.id] = { avg, median: avg, promoters, passives, detractors };
    } else if (q.type === 'single_choice' || q.type === 'dropdown') {
      const counts = {};
      answers.forEach((a) => { counts[a.value] = (counts[a.value] || 0) + 1; });
      questionAnalytics[q.id] = counts;
    } else if (q.type === 'multiple_choice') {
      const counts = {};
      answers.forEach((a) => {
        const vals = Array.isArray(a.value) ? a.value : [];
        vals.forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
      });
      questionAnalytics[q.id] = counts;
    } else if (q.type === 'rating_stars') {
      const values = answers.map((a) => Number(a.value)).filter((v) => !isNaN(v));
      const avg = values.length > 0 ? +(values.reduce((s, v) => s + v, 0) / values.length).toFixed(1) : 0;
      const distribution = [0, 0, 0, 0, 0];
      values.forEach((v) => { if (v >= 1 && v <= 5) distribution[v - 1]++; });
      questionAnalytics[q.id] = { avg, distribution };
    } else if (q.type === 'yes_no') {
      const yesCount = answers.filter((a) => a.value === true).length;
      const noCount = answers.length - yesCount;
      const t = answers.length || 1;
      questionAnalytics[q.id] = { yes: Math.round((yesCount / t) * 100), no: Math.round((noCount / t) * 100) };
    } else if (q.type === 'matrix') {
      const rows = q.config?.rows || [];
      const result = {};
      rows.forEach((row) => {
        const vals = answers.map((a) => (a.value && a.value[row.id]) ? Number(a.value[row.id]) : null).filter((v) => v !== null);
        result[row.label.toLowerCase()] = vals.length > 0 ? +(vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(1) : 0;
      });
      questionAnalytics[q.id] = result;
    }
  });

  return {
    responseOverTime,
    deviceBreakdown,
    completionFunnel,
    npsDistribution: [], // simplified
    responseTimeDistribution: [],
    questionAnalytics,
  };
}
