import React, { useState, useEffect } from 'react'

const CartoonLime = () => (
  <svg width="60" height="60" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="40" fill="#b2e071" stroke="#1a1a1a" strokeWidth="4"/>
    <path d="M50 10 L50 20" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round"/>
    <path d="M40 15 Q50 5 60 15" fill="none" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round"/>
    <circle cx="35" cy="45" r="5" fill="#1a1a1a"/>
    <circle cx="65" cy="45" r="5" fill="#1a1a1a"/>
    <path d="M45 60 Q50 68 55 60" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" fill="none"/>
  </svg>
);

const CartoonDrop = () => (
  <svg width="40" height="40" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 10 Q20 50 20 70 A30 30 0 0 0 80 70 Q80 50 50 10 Z" fill="#f7bd77" stroke="#1a1a1a" strokeWidth="4"/>
    <path d="M35 65 A15 15 0 0 0 50 85" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" fill="none"/>
  </svg>
);

const CartoonLeaf = () => (
  <svg width="50" height="50" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 90 Q10 20 50 10 Q90 20 90 50 Q80 90 10 90 Z" fill="#e1f5c4" stroke="#1a1a1a" strokeWidth="4"/>
    <path d="M10 90 L75 25" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round"/>
  </svg>
);

const CartoonJuiceBox = () => (
  <svg width="70" height="70" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="25" y="25" width="50" height="60" rx="8" fill="#ffffff" stroke="#1a1a1a" strokeWidth="4"/>
    <rect x="35" y="45" width="30" height="25" rx="4" fill="#f7bd77" stroke="#1a1a1a" strokeWidth="4"/>
    <path d="M40 25 L50 5 L60 5" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" fill="none"/>
  </svg>
);

function LandingPage({ onGoToDashboard }) {
  return (
    <div className="digital-zest-landing">
      <div className="zest-pulse-bg"></div>

      {/* Floating Decorations */}
      <div className="floating-element" style={{ position: 'absolute', top: '15%', left: '8%' }}><CartoonLime /></div>
      <div className="floating-element delay-1" style={{ position: 'absolute', top: '25%', right: '12%' }}><CartoonDrop /></div>
      <div className="floating-element delay-2" style={{ position: 'absolute', bottom: '20%', left: '15%' }}><CartoonJuiceBox /></div>
      <div className="floating-element delay-3" style={{ position: 'absolute', top: '50%', right: '8%' }}><CartoonLeaf /></div>
      <div className="floating-element" style={{ position: 'absolute', bottom: '10%', right: '25%' }}><CartoonLime /></div>

      {/* Hero Section */}
      <header className="zest-hero">
        <h1 className="zest-headline">Stop letting your best leads turn sour.</h1>
        <p className="zest-subheadline">
          TimeLime automatically identifies and 'squeezes' value out of trials that are stalling. The Zero-Config Activation Agent for SaaS.
        </p>
        <div className="zest-cta-group">
          <button className="btn-frost" onClick={onGoToDashboard}>Install in 60 Seconds</button>
          <span className="zest-subtext">No credit card required. Flat $99/mo.</span>
        </div>
      </header>
      
      {/* The Pain Visual */}
      <section className="zest-pain-visual">
        <div className="pain-split competitor">
          <h3 className="pain-title">Typical Onboarding Workflow</h3>
          <div className="messy-gantt">
            <div className="messy-box box-gray">Manual Email Draft #3</div>
            <div className="messy-box box-error">Error: 404</div>
            <div className="messy-box box-gray-overlap">Zapier Integration Failing</div>
          </div>
        </div>
        <div className="pain-split timelime">
          <h3 className="pain-title">The "Freshness Trail"</h3>
          <div className="lime-trail">
            <div className="trail-dot green"></div><div className="trail-line green"></div>
            <div className="trail-dot green"></div><div className="trail-line yellow"></div>
            <div className="trail-dot yellow pulsing"></div>
            <div className="squeeze-arrow">Green Squeeze →</div>
            <div className="trail-line green"></div><div className="trail-dot green"></div>
          </div>
          <p className="pain-caption">We build the 'Freshness Trail' automatically.</p>
        </div>
      </section>

      {/* Agentic AI Demo */}
      <section className="zest-agent-demo">
        <div className="terminal-window">
          <div className="terminal-header">
            <span className="dot red"></span><span className="dot yellow"></span><span className="dot green"></span>
          </div>
          <div className="terminal-body">
            <p><span className="terminal-code">User Stalled at Page:</span> /integrations</p>
            <p className="fade-in-1">[TimeLime Agent Analyzing last session...]</p>
            <p className="fade-in-2">[Generating Contextual Squeeze...]</p>
            <div className="typewriter-output">
              <p>Hey there,</p>
              <p>I noticed you got stalled setting up your Stripe integration.</p>
              <p>Here’s the specific API key format it expects.</p>
              <p>Click here to jump straight to the settings page and finish the setup.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'dashboard'
  const [profiles, setProfiles] = useState([]);

  useEffect(() => {
    if (view !== 'dashboard') return;
    const fetchZest = async () => {
      try {
        const res = await fetch('http://localhost:3000/api/profiles');
        const data = await res.json();
        setProfiles(data);
      } catch (e) {
        console.error('Failed to fetch profiles', e);
      }
    };
    fetchZest();
    const int = setInterval(fetchZest, 2000);
    return () => clearInterval(int);
  }, [view]);

  if (view === 'landing') {
    return <LandingPage onGoToDashboard={() => setView('dashboard')} />;
  }

  return (
    <div className="zest-app-container">
      {/* Sidebar Nav */}
      <nav className="zest-nav">
        <div className="zest-logo">TimeLime</div>
        <ul className="zest-nav-links">
          <li className="active">The Grove</li>
          <li>Integrations</li>
          <li>Settings</li>
        </ul>
        <button className="zest-nav-return" onClick={() => setView('landing')}>← Back to Setup</button>
      </nav>

      {/* Main Content */}
      <main className="zest-main">
        {/* Floating Decorations */}
        <div className="floating-element delay-2" style={{ position: 'absolute', top: '15%', right: '5%' }}><CartoonLime /></div>
        <div className="floating-element" style={{ position: 'absolute', bottom: '5%', left: '5%' }}><CartoonLeaf /></div>
        <div className="floating-element delay-1" style={{ position: 'absolute', bottom: '15%', right: '30%' }}><CartoonDrop /></div>

        {/* Activation Funnel Header */}
        <header className="zest-funnel-header">
          <div>
            <h1 className="grove-title">Digital Grove</h1>
            <p className="grove-subtitle">Monitoring real-time trial health</p>
          </div>
          <div className="activation-stat">
            <span className="stat-label">Activation Rate</span>
            <span className="stat-value">
              {profiles.length > 0 
                ? Math.round((profiles.filter(p => p.status === 'Green').length / profiles.length) * 100) 
                : 0}%
            </span>
            <span className="stat-trend positive">Real-time health</span>
          </div>
        </header>

        <div className="grove-layout-split">
          {/* Lime Card Grid */}
          <section className="grove-grid-section">
            <div className="lime-grid">
              {profiles.length === 0 && <p style={{color: '#888'}}>Waiting for raw tracking telemetry from port 4000...</p>}
              
              {profiles.map(p => {
                const idleSeconds = (Date.now() - p.last_active) / 1000;
                const isRind = idleSeconds > 604800; // > 7 days mock
                
                return (
                  <div key={p.id} className={`zest-card ${p.status === 'Green' ? 'status-green' : (isRind ? 'status-rind' : 'status-yellow')}`}>
                    <div className="card-top">
                      <div className="zest-score-circle">
                        <svg viewBox="0 0 36 36" className="circular-chart">
                          <path className="circle-bg"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <path className="circle"
                            strokeDasharray={`${p.status === 'Green' ? 85 : 30}, 100`}
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <text x="18" y="20.35" className="percentage">{p.status === 'Green' ? '85' : '30'}</text>
                        </svg>
                      </div>
                      <div className="card-meta">
                        <h4>{p.email ? p.email.split('@')[0] : (p.id.includes('sid_') ? 'Guest' : p.id)}</h4>
                        <span className="user-hash">{p.id.substring(0,8)}</span>
                      </div>
                    </div>
                    <div className="card-bottom">
                      <p className="blockage-label">Current Status</p>
                      <p className="blockage-text">
                        {p.status === 'Green' ? 'Squeezy & Fresh!' : 'Turning Yellow. Needs a Squeeze!'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Daily Squeeze Sidebar */}
          <aside className="daily-squeeze-panel">
            <h3 className="squeeze-title">Limes that need a Squeeze ({profiles.filter(p => p.status === 'Yellow').length})</h3>
            <p className="squeeze-desc">High-value stalling leads</p>
            
            <div className="squeeze-list">
              {profiles.filter(p => p.status === 'Yellow').map(p => {
                const idleMs = Date.now() - p.last_active;
                const idleMins = Math.floor(idleMs / 60000);
                const idleSecs = Math.floor((idleMs % 60000) / 1000);
                
                return (
                  <div key={'sq-'+p.id} className="squeeze-item">
                    <div className="sq-info">
                      <strong>{p.email ? p.email.split('@')[0] : p.id.substring(0,8)}...</strong>
                      <span>Quiet for {idleMins > 0 ? `${idleMins}m` : `${idleSecs}s`}</span>
                    </div>
                    <button className="sq-refresh-btn" onClick={() => alert(`Reviewing Stall for ${p.id}...\n\nSherpa Insight: User stalled after 3 steps. Sending contextual nudge to ${p.email || 'unknown'}...`)}>
                      Refresh
                    </button>
                  </div>
                );
              })}
              {profiles.filter(p => p.status === 'Yellow').length === 0 && 
                <p style={{fontSize: '0.85rem', color: '#666', marginTop: '1rem'}}>All leads are fresh.</p>
              }
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
