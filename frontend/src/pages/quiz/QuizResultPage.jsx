import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import API from '../../services/api';

export default function QuizResultPage() {
  const { topicId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const submitted = useRef(false);

  const [saving, setSaving] = useState(true);

  // Read state
  const { score, total, timeLeft, questions, userAnswers, isHistory } = location.state || {};

  useEffect(() => {
    // If someone navigates to /results directly without taking a quiz, redirect
    if (!questions) {
      navigate('/dashboard');
      return;
    }

    const saveResult = async () => {
      // Do not save to DB if we are just viewing past history!
      if (submitted.current || isHistory) {
        setSaving(false);
        return;
      }
      submitted.current = true;

      const timeTaken = (15 * 60) - timeLeft;
      const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

      try {
        await API.post('/quiz/submit', {
          topic: topicId,
          score,
          totalQuestions: total,
          accuracy,
          timeTaken,
          questions,
          userAnswers
        });
      } catch (err) {
        console.error('Failed to save quiz results:', err);
      } finally {
        setSaving(false);
      }
    };

    saveResult();
  }, [questions, navigate, topicId, score, total, timeLeft, isHistory, userAnswers]);

  if (!questions) return null;

  const timeTaken = (15 * 60) - timeLeft;
  const mins = Math.floor(timeTaken / 60);
  const secs = timeTaken % 60;
  const accuracy = Math.round((score / total) * 100);

  return (
    <div className="results-layout">
      <div className="results-header-container">
        <h1>{isHistory ? 'Historical Quiz Report 📊' : 'Quiz Complete! 🎉'}</h1>
        
        <div className="results-summary-cards">
          <div className="summary-card">
            <span className="summary-label">Score</span>
            <span className="summary-value" style={{ color: 'var(--primary-light)' }}>
              {score} <small>/ {total}</small>
            </span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Accuracy</span>
            <span className="summary-value" style={{ color: accuracy >= 70 ? 'var(--success)' : 'var(--warning)' }}>
              {accuracy}%
            </span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Time Taken</span>
            <span className="summary-value">
              {mins > 0 ? `${mins}m ` : ''}{secs}s
            </span>
          </div>
        </div>

        <div className="results-actions">
          <button className="btn btn-ghost" onClick={() => navigate('/dashboard')}>
            🏠 Back to Dashboard
          </button>
          <button className="btn btn-primary" onClick={() => navigate(`/quiz/${topicId}`)}>
            🔁 Retry this Topic
          </button>
        </div>
      </div>

      <div className="results-breakdown">
        <h3>Detailed Report & Analysis</h3>
        
        {saving ? (
          <p style={{ color: 'var(--text-secondary)' }}>Saving your results...</p>
        ) : (
          <div className="breakdown-list">
            {questions.map((q, i) => {
              const userAnswer = userAnswers[i];
              const isCorrect = userAnswer === q.correctIndex;
              const isSkipped = userAnswer === null || userAnswer === undefined;

              return (
                <div key={i} className={`breakdown-item ${isCorrect ? 'correct' : 'wrong'}`}>
                  <div className="breakdown-qheader">
                    <span className="q-number">Q{i + 1}</span>
                    <span className={`q-status ${isCorrect ? 'success' : isSkipped ? 'skipped' : 'error'}`}>
                      {isCorrect ? 'Correct ✅' : isSkipped ? 'Skipped ⚪' : 'Incorrect ❌'}
                    </span>
                  </div>
                  <h4 className="q-text">{q.question}</h4>
                  
                  <div className="q-options-comparison">
                    <div className="q-selected">
                      <span>Your Answer:</span>
                      <strong>
                        {isSkipped ? 'None' : q.options[userAnswer]}
                      </strong>
                    </div>
                    {!isCorrect && (
                      <div className="q-correct">
                        <span>Correct Answer:</span>
                        <strong>{q.options[q.correctIndex]}</strong>
                      </div>
                    )}
                  </div>

                  <div className="q-explanation">
                    <p><strong>Explanation:</strong> {q.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
