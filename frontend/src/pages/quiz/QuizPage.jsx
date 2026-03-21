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
  const [selectedOption, setSelectedOption] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  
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
    if (showExplanation) return; // Prevent changing answer after checking
    setSelectedOption(idx);
  };

  const handleCheckAnswer = () => {
    if (selectedOption === null) return;
    setShowExplanation(true);
    
    if (selectedOption === questions[currentIdx].correctIndex) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(i => i + 1);
      setSelectedOption(null);
      setShowExplanation(false);
    } else {
      handleFinishQuiz();
    }
  };

  const handleFinishQuiz = () => {
    // Navigate to results (Phase 6)
    navigate(`/results/${topicId}`, { state: { score, total: questions.length, timeLeft } });
  };

  if (loading) {
    return (
      <div className="quiz-layout centered">
        <div className="ai-loader">
          <div className="spinner" style={{ width: '48px', height: '48px', borderWidth: '3px', borderTopColor: 'var(--primary)' }} />
          <h3>AI is crafting your quiz...</h3>
          <p>Generating 10 unique questions just for you. Please wait.</p>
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
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')} style={{ marginTop: '20px' }}>
            Back to Topics
          </button>
        </div>
      </div>
    );
  }

  const q = questions[currentIdx];
  const mins = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const secs = (timeLeft % 60).toString().padStart(2, '0');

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
            {q.options.map((opt, idx) => {
              let btnClass = "option-btn";
              if (showExplanation) {
                if (idx === q.correctIndex) btnClass += " correct";
                else if (idx === selectedOption) btnClass += " wrong";
              } else if (idx === selectedOption) {
                btnClass += " selected";
              }

              return (
                <button 
                  key={idx} 
                  className={btnClass} 
                  onClick={() => handleOptionClick(idx)}
                  disabled={showExplanation}
                >
                  <span className="option-marker">{String.fromCharCode(65 + idx)}</span>
                  {opt}
                </button>
              );
            })}
          </div>

          {showExplanation && (
            <div className={`explanation-box ${selectedOption === q.correctIndex ? 'is-correct' : 'is-wrong'}`}>
              <h4>{selectedOption === q.correctIndex ? '✅ Correct!' : '❌ Incorrect!'}</h4>
              <p>{q.explanation}</p>
            </div>
          )}
        </div>
      </main>

      <footer className="quiz-footer">
        <button className="btn btn-ghost" onClick={() => navigate('/dashboard')}>Exit Quiz</button>
        
        {!showExplanation ? (
          <button 
            className="btn btn-primary" 
            onClick={handleCheckAnswer} 
            disabled={selectedOption === null}
          >
            Check Answer
          </button>
        ) : (
          <button className="btn btn-primary" onClick={handleNext}>
            {currentIdx === questions.length - 1 ? 'Finish Quiz' : 'Next Question →'}
          </button>
        )}
      </footer>
    </div>
  );
}
