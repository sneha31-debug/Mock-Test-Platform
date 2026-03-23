import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';

export default function QuizPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 mins

  // Timer logic
  useEffect(() => {
    if (loading || questions.length === 0) return;
    if (timeLeft <= 0) return handleFinishQuiz();
    
    const t = setInterval(() => setTimeLeft(l => l - 1), 1000);
    return () => clearInterval(t);
  }, [loading, questions.length, timeLeft]);

  // Fetch Questions
  useEffect(() => {
    const generateQuestions = async () => {
      try {
        const res = await API.get(`/quiz/generate/${topicId}`);
        if (res.data.success) {
          setQuestions(res.data.questions);
          setUserAnswers(new Array(res.data.questions.length).fill(null));
        }
      } catch (err) {
        if (err.response?.data?.isMissingKey) {
          setError(err.response.data.message);
        } else {
          setError('Failed to generate questions. Model may be busy.');
        }
      } finally {
        setLoading(false);
      }
    };
    generateQuestions();
  }, [topicId]);

  const handleOptionClick = (idx) => {
    setUserAnswers(prev => {
      const newAnswers = [...prev];
      newAnswers[currentIdx] = idx;
      return newAnswers;
    });
  };

  const handlePrevious = () => {
    if (currentIdx > 0) setCurrentIdx(i => i - 1);
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) setCurrentIdx(i => i + 1);
  };

  const handleFinishQuiz = () => {
    // Calculate final score here before navigating
    let finalScore = 0;
    questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctIndex) {
        finalScore++;
      }
    });

    navigate(`/results/${topicId}`, { 
      state: { 
        score: finalScore, 
        total: questions.length, 
        timeLeft,
        questions,
        userAnswers
      } 
    });
  };

  if (loading) {
    return (
      <div className="quiz-layout centered">
        <div className="ai-loader">
          <div className="spinner" style={{ width: '48px', height: '48px', borderWidth: '3px', borderTopColor: 'var(--primary)' }} />
          <h3>AI is crafting your quiz...</h3>
          <p>Generating completely new, unique questions just for you.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-layout centered">
        <div className="error-card">
          <h2>Oops!</h2>
          <p>{error}</p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '24px' }}>
            <button className="btn btn-outline" onClick={() => navigate('/dashboard')}>
              Back to Topics
            </button>
            <button className="btn btn-primary" onClick={() => window.location.reload()}>
              Retry Generation
            </button>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[currentIdx];
  const mins = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const secs = (timeLeft % 60).toString().padStart(2, '0');
  const activeAnswer = userAnswers[currentIdx];

  return (
    <div className="quiz-layout">
      <header className="quiz-header">
        <div className="quiz-progress">
          <span>Question {currentIdx + 1} of {questions.length}</span>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}></div>
          </div>
        </div>
        <div className="quiz-timer">
          ⏱ {mins}:{secs}
        </div>
      </header>

      <main className="quiz-main">
        <div className="question-card">
          <h2 className="question-text">{q.question}</h2>

          <div className="options-grid">
            {q.options.map((opt, idx) => (
              <button 
                key={idx} 
                className={`option-btn ${activeAnswer === idx ? 'selected' : ''}`} 
                onClick={() => handleOptionClick(idx)}
              >
                <span className="option-marker">{String.fromCharCode(65 + idx)}</span>
                {opt}
              </button>
            ))}
          </div>
        </div>
      </main>

      <footer className="quiz-footer" style={{ gap: '16px', flexWrap: 'wrap' }}>
        <button className="btn btn-ghost" onClick={() => navigate('/dashboard')} style={{ marginRight: 'auto' }}>Exit Quiz</button>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            className="btn btn-outline" 
            onClick={handlePrevious} 
            disabled={currentIdx === 0}
          >
            ← Previous
          </button>
          
          <button 
            className="btn btn-outline" 
            onClick={handleNext} 
            disabled={currentIdx === questions.length - 1}
          >
            Next →
          </button>
        </div>

        <button className="btn btn-primary" onClick={handleFinishQuiz} style={{ marginLeft: 'auto' }}>
          Submit Quiz
        </button>
      </footer>
    </div>
  );
}
