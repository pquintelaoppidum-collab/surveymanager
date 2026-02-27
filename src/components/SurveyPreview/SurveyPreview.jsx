import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, CheckCircle, Clock, Globe } from 'lucide-react';
import { QuestionRenderer } from '../QuestionTypes';

function WelcomeScreen({ survey, onStart }) {
  return (
    <div className="text-center py-12 px-6">
      <div className="w-16 h-16 bg-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
        <span className="text-white font-bold text-xl">JLR</span>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 mb-3">{survey.name}</h1>
      <p className="text-gray-500 mb-6 max-w-md mx-auto">{survey.description}</p>
      <div className="flex items-center justify-center gap-4 text-sm text-gray-400 mb-8">
        <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> ~5 minutes</span>
        <span className="flex items-center gap-1"><Globe className="w-4 h-4" /> {survey.languages?.join(', ').toUpperCase()}</span>
      </div>
      <button
        onClick={onStart}
        className="px-8 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium text-lg"
      >
        Start Survey
      </button>
    </div>
  );
}

function ThankYouScreen({ onClose }) {
  return (
    <div className="text-center py-12 px-6">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="w-10 h-10 text-green-600" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-3">Thank you for your feedback!</h2>
      <p className="text-gray-500 mb-8 max-w-md mx-auto">
        Your responses have been recorded. We appreciate you taking the time to share your thoughts with us.
      </p>
      {onClose && (
        <button
          onClick={onClose}
          className="px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
        >
          Close
        </button>
      )}
    </div>
  );
}

export default function SurveyPreview({ survey, questions, mode, onClose }) {
  const [screen, setScreen] = useState('welcome');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const progress = totalQuestions > 0 ? ((currentIndex) / totalQuestions) * 100 : 0;

  const validate = () => {
    if (!currentQuestion) return true;
    if (currentQuestion.required) {
      const answer = answers[currentQuestion.id];
      if (answer === undefined || answer === null || answer === '' || (Array.isArray(answer) && answer.length === 0)) {
        setErrors({ [currentQuestion.id]: 'This question is required' });
        return false;
      }
      if (currentQuestion.type === 'matrix') {
        const rows = currentQuestion.config?.rows || [];
        const matrixVal = answer || {};
        const unanswered = rows.some((r) => matrixVal[r.id] === undefined);
        if (unanswered) {
          setErrors({ [currentQuestion.id]: 'Please rate all aspects' });
          return false;
        }
      }
    }
    setErrors({});
    return true;
  };

  const handleNext = () => {
    if (!validate()) return;
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      setScreen('thankyou');
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setErrors({});
      setCurrentIndex((i) => i - 1);
    }
  };

  const handleAnswer = (value) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
    if (errors[currentQuestion?.id]) {
      setErrors({});
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">JLR</span>
            </div>
            <span className="text-sm font-medium text-gray-600">{survey.name}</span>
          </div>
          <div className="flex items-center gap-3">
            {mode === 'preview' && (
              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full font-medium">Preview Mode</span>
            )}
            {onClose && (
              <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 flex items-start justify-center px-4 py-8">
        <div className="w-full max-w-2xl">
          {screen === 'welcome' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <WelcomeScreen survey={survey} onStart={() => setScreen('questions')} />
            </div>
          )}

          {screen === 'questions' && currentQuestion && (
            <div>
              {/* Progress bar */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500">Question {currentIndex + 1} of {totalQuestions}</span>
                  <span className="text-sm text-gray-500">{Math.round(progress)}%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-green-500 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Question card */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-1">
                    {currentQuestion.title}
                    {currentQuestion.required && <span className="text-red-500 ml-1">*</span>}
                  </h2>
                  {currentQuestion.description && (
                    <p className="text-sm text-gray-500">{currentQuestion.description}</p>
                  )}
                </div>

                <QuestionRenderer
                  question={currentQuestion}
                  value={answers[currentQuestion.id]}
                  onChange={handleAnswer}
                  error={errors[currentQuestion.id]}
                />
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between mt-6">
                <button
                  onClick={handlePrevious}
                  disabled={currentIndex === 0}
                  className="flex items-center gap-2 px-5 py-2.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium text-gray-700"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>
                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 px-5 py-2.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  {currentIndex === totalQuestions - 1 ? 'Submit' : 'Next'}
                  {currentIndex < totalQuestions - 1 && <ChevronRight className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {screen === 'thankyou' && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
              <ThankYouScreen onClose={onClose} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
