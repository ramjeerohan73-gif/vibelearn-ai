import { useOnboarding } from '../../hooks/useOnboarding'

export function LandingScreen() {
  const { dispatch } = useOnboarding()

  return (
    <div style={{
      height: '100vh',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(-45deg, #e0f7ff, #f3e8ff, #e8fff3, #fff3e6, #e6f0ff)',
      backgroundSize: '400% 400%',
      animation: 'bg 6s ease infinite',
      position: 'relative',
      margin: 0,
      padding: 0,
      fontFamily: 'Segoe UI, Arial'
    }}>
      <style>{`
        @keyframes bg {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(65px);
          opacity: 0.6;
          animation: float 6s infinite ease-in-out;
        }
        .o1 { width: 320px; height: 320px; background: #00d4ff55; top: 10%; left: 15%; }
        .o2 { width: 360px; height: 360px; background: #a855ff55; bottom: 10%; right: 15%; animation-delay: 1s; }
        .o3 { width: 260px; height: 260px; background: #00ffb355; top: 60%; left: 60%; animation-delay: 2s; }
        @keyframes float {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-25px) scale(1.1); }
        }
        .icon {
          position: absolute;
          font-size: 48px;
          opacity: 0.75;
          animation: float2 4s infinite ease-in-out;
          filter: drop-shadow(0 0 10px rgba(0,0,0,0.1));
        }
        .i1 { top: 12%; left: 18%; }
        .i2 { top: 20%; right: 15%; animation-delay: 0.5s; }
        .i3 { bottom: 18%; left: 20%; animation-delay: 1s; }
        .i4 { bottom: 22%; right: 18%; animation-delay: 1.5s; }
        @keyframes float2 {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
        .container {
          text-align: center;
          position: relative;
          animation: fade 0.8s ease forwards;
          opacity: 0;
        }
        @keyframes fade {
          to { opacity: 1; }
        }
        h1 {
          fontSize: 54px;
          fontWeight: 900;
          background: linear-gradient(90deg, #00bcd4, #7c4dff, #00c853);
          WebkitBackgroundClip: text;
          backgroundClip: text;
          color: transparent;
          animation: pop 0.8s ease forwards;
          transform: scale(0.8);
          opacity: 0;
        }
        @keyframes pop {
          to { transform: scale(1); opacity: 1; }
        }
        .book {
          marginTop: 10px;
          fontSize: 34px;
          animation: bookAnim 1.5s infinite ease-in-out;
          display: inline-block;
        }
        @keyframes bookAnim {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-6px) rotate(2deg); }
        }
        .card {
          marginTop: 35px;
          padding: 30px;
          width: 340px;
          background: rgba(255,255,255,0.6);
          backdropFilter: blur(12px);
          borderRadius: 18px;
          border: 1px solid rgba(255,255,255,0.8);
          boxShadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        .card h2 {
          fontSize: 20px;
          color: #222;
        }
        .card span {
          color: #7c4dff;
        }
        button {
          marginTop: 15px;
          padding: 10px 18px;
          border: none;
          borderRadius: 12px;
          cursor: pointer;
          background: linear-gradient(90deg, #00bcd4, #7c4dff);
          color: white;
          fontWeight: 600;
          transition: 0.3s;
        }
        button:hover {
          transform: scale(1.05);
        }
      `}</style>
      
      <div className="orb o1"></div>
      <div className="orb o2"></div>
      <div className="orb o3"></div>
      
      <div className="icon i1">🧠</div>
      <div className="icon i2">📊</div>
      <div className="icon i3">📘</div>
      <div className="icon i4">🎓</div>
      
      <div className="container">
        <h1>VibeLearn AI</h1>
        <div className="book">📚</div>
        <p style={{ marginTop: '8px', fontSize: '16px', color: '#333', letterSpacing: '1px' }}>
          Smart Learning Powered by Artificial Intelligence
        </p>
        <div className="card">
          <h2>Learn <span>Smarter</span> Every Day</h2>
          <p style={{ fontSize: '14px', marginTop: '10px' }}>
            AI-powered education with personalized learning experience.
          </p>
          <button onClick={() => dispatch({ type: 'GO_TO_STUDENT_AUTH' })}>Start Learning</button>
        </div>
      </div>
    </div>
  )
}
