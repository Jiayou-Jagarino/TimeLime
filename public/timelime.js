// TimeLime Zero-Config 'Digital Sherpa' Integration
(function() {
  if (window.TimeLimeInitialized) return;
  window.TimeLimeInitialized = true;

  const TIMELIME_ENDPOINT = 'http://localhost:3000/api/ingest'; // Will point to our backend

  let eventBuffer = [];
  let userContext = {
    userId: null,
    sessionId: session_id(),
  };

  function session_id() {
    let sid = localStorage.getItem('timelime_sid');
    if (!sid) {
      sid = 'sid_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('timelime_sid', sid);
    }
    return sid;
  }

  function identify() {
    // Attempt Auto-Identify from local storage
    const knownKeys = ['user_id', 'profile', 'userId', 'token', 'jwt'];
    for (let key of knownKeys) {
      let val = localStorage.getItem(key);
      if (val && typeof val === 'string' && val.length < 100) {
        userContext.userId = val;
        break;
      }
    }
    // Fallback exposed global 
    window.timelime = {
      identify: (id) => { userContext.userId = id; console.log('[TimeLime] Auto-detect bypassed, identified as', id); }
    };
  }

  const scriptTag = document.currentScript || document.querySelector('script[src*="timelime.js"]');
  const API_KEY = scriptTag ? scriptTag.getAttribute('data-api-key') : null;

  function pushEvent(type, payload) {
    eventBuffer.push({
      type,
      payload,
      timestamp: Date.now(),
      url: window.location.href,
      user_context: userContext
    });
    
    // Low threshold for MVP real-time feel
    if (eventBuffer.length >= 1 || type === 'unload') {
      flush();
    }
  }

  async function flush() {
    if (eventBuffer.length === 0) return;
    const batch = [...eventBuffer];
    eventBuffer = [];
    try {
        fetch(TIMELIME_ENDPOINT, { 
            method: 'POST', 
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY || ''
            },
            body: JSON.stringify(batch) 
        });
        console.log('[TimeLime Intake] Buffered events streamed correctly.');
    } catch(e) {
        console.error('[TimeLime] Intake error:', e);
    }
  }

  // Intercept Clicks
  document.addEventListener('click', (e) => {
    // Find closest interactive element
    const el = e.target.closest('button, a, input[type="submit"]');
    if (el) {
      const text = el.innerText || el.getAttribute('aria-label') || el.value;
      if (text) {
        pushEvent('click', { text: text.trim(), tag: el.tagName, id: el.id, class: el.className });
      }
    }
  });

  // Intercept Form Submits
  document.addEventListener('submit', (e) => {
    pushEvent('form_submit', { form_id: e.target.id, action: e.target.action });
  });

  // Intercept Page Views / History Push
  let lastUrl = location.href; 
  new window.MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
      lastUrl = url;
      pushEvent('navigate', { path: location.pathname });
    }
  }).observe(document, {subtree: true, childList: true});

  identify();
  console.log('[TimeLime] Tracker Active. Waiting for Aha! nodes.');
  
})();
