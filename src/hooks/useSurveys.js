import { useState, useEffect, useCallback } from 'react';
import {
  fetchSurveys,
  fetchQuestions,
  fetchResponses,
  fetchAnalytics,
  createSurvey,
  updateSurvey,
  deleteSurvey,
  saveQuestions,
  deleteResponse,
} from '../lib/surveyService';

export function useSurveys() {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await fetchSurveys();
    setSurveys(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const create = async (survey) => {
    const created = await createSurvey(survey);
    setSurveys((prev) => [created, ...prev]);
    return created;
  };

  const update = async (id, updates) => {
    const updated = await updateSurvey(id, updates);
    setSurveys((prev) => prev.map((s) => (s.id === id ? { ...s, ...updated } : s)));
    return updated;
  };

  const remove = async (id) => {
    await deleteSurvey(id);
    setSurveys((prev) => prev.filter((s) => s.id !== id));
  };

  return { surveys, loading, reload: load, create, update, remove };
}

export function useQuestions(surveyId) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!surveyId) { setQuestions([]); setLoading(false); return; }
    setLoading(true);
    const data = await fetchQuestions(surveyId);
    setQuestions(data);
    setLoading(false);
  }, [surveyId]);

  useEffect(() => { load(); }, [load]);

  const save = async (questionList) => {
    if (!surveyId) return;
    const saved = await saveQuestions(surveyId, questionList);
    setQuestions(saved);
    return saved;
  };

  return { questions, loading, reload: load, save };
}

export function useResponses(surveyId) {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!surveyId) { setResponses([]); setLoading(false); return; }
    setLoading(true);
    const data = await fetchResponses(surveyId);
    setResponses(data);
    setLoading(false);
  }, [surveyId]);

  useEffect(() => { load(); }, [load]);

  const remove = async (id) => {
    await deleteResponse(id);
    setResponses((prev) => prev.filter((r) => r.id !== id));
  };

  return { responses, loading, reload: load, remove };
}

export function useAnalytics(surveyId) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!surveyId) { setAnalytics(null); setLoading(false); return; }
    setLoading(true);
    const data = await fetchAnalytics(surveyId);
    setAnalytics(data);
    setLoading(false);
  }, [surveyId]);

  useEffect(() => { load(); }, [load]);

  return { analytics, loading, reload: load };
}
