import { useNavigate } from 'react-router-dom';

export default function TopicCard({ topic }) {
  const navigate = useNavigate();

  const handleStartPractice = () => {
    // Phase 4: Navigates to Quiz interface
    navigate(`/quiz/${topic.id}`);
  };

  return (
    <div 
      className="topic-card" 
      onClick={handleStartPractice}
      style={{ '--topic-color': topic.color }}
    >
      <div className="topic-icon-wrapper" style={{ background: `${topic.color}22`, color: topic.color }}>
        <span className="topic-icon">{topic.icon}</span>
      </div>
      
      <h3 className="topic-name">{topic.name}</h3>

      <div className="topic-stats">
        {topic.bestScore !== null ? (
          <div className="stat-badge">
            <span className="stat-label">Best</span>
            <span className="stat-value">{topic.bestScore}/{topic.totalQuestions}</span>
          </div>
        ) : (
          <div className="stat-badge stat-badge-empty">
            <span className="stat-label">Not Attempted</span>
          </div>
        )}
      </div>

      <div className="topic-card-action">
        Practice →
      </div>
    </div>
  );
}
