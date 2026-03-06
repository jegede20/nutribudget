// NutriBudget — Supabase Client
// Replace SUPABASE_URL and SUPABASE_ANON_KEY with your actual values from supabase.com
(function() {
  const SUPABASE_URL = 'https://shxagujcakimkrpwdwkq.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNoeGFndWpjYWtpbWtycHdkd2txIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzI4MjcxMDgsImV4cCI6MjA4ODQwMzEwOH0.UrWxiRwpsAjGKC8kpDpYLYL_N-337uvgi9wDP_9-Cow';

  // Load Supabase SDK from CDN then initialize
  if (typeof window._supabase !== 'undefined') return;

  const script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
  script.onload = function() {
    window._supabase = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    document.dispatchEvent(new Event('supabaseReady'));
  };
  script.onerror = function() {
    console.warn('Supabase failed to load — running in demo/offline mode');
    // Create a mock client for demo mode
    window._supabase = createMockClient();
    document.dispatchEvent(new Event('supabaseReady'));
  };
  document.head.appendChild(script);

  function createMockClient() {
    const mockUser = { id: 'demo-user-001', email: 'demo@nutribudget.app' };
    let isLoggedIn = localStorage.getItem('nb_demo_logged_in') === '1';
    return {
      auth: {
        getUser: async () => isLoggedIn ? { data: { user: mockUser }, error: null } : { data: { user: null }, error: null },
        getSession: async () => isLoggedIn ? { data: { session: { user: mockUser } }, error: null } : { data: { session: null }, error: null },
        signInWithPassword: async ({ email, password }) => {
          if (email && password) {
            isLoggedIn = true; localStorage.setItem('nb_demo_logged_in','1');
            return { data: { user: mockUser }, error: null };
          }
          return { data: null, error: { message: 'Invalid credentials' } };
        },
        signUp: async ({ email }) => {
          isLoggedIn = true; localStorage.setItem('nb_demo_logged_in','1');
          return { data: { user: { ...mockUser, email } }, error: null };
        },
        signOut: async () => { isLoggedIn = false; localStorage.removeItem('nb_demo_logged_in'); return { error: null }; },
        onAuthStateChange: (cb) => { return { data: { subscription: { unsubscribe: () => {} } } }; }
      },
      from: (table) => ({
        select: (cols) => ({ eq: (col, val) => ({ single: async () => ({ data: getMockData(table), error: null }), data: [], error: null, order: () => ({ limit: () => ({ data: [], error: null }) }) }), order: (col, opts) => ({ limit: (n) => ({ data: [], error: null }) }), data: getMockData(table), error: null }),
        insert: (rows) => ({ select: () => ({ single: async () => ({ data: { id: 'mock-' + Date.now(), ...rows }, error: null }) }), single: async () => ({ data: { id: 'mock-' + Date.now(), ...rows }, error: null }) }),
        upsert: async (data) => ({ data, error: null }),
        update: (data) => ({ eq: (col, val) => ({ data, error: null }) }),
        delete: () => ({ eq: (col, val) => ({ data: null, error: null }) })
      })
    };
  }
  function getMockData(table) {
    if (table === 'profiles') return { id: 'demo-user-001', email: 'demo@nutribudget.app', budget: 18000, location: 'NG', dietary_goal: 'balanced', household_size: 2, allergies: '' };
    return null;
  }
})();
