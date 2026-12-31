'use strict';

// The static site supplies only public configuration on this script tag.
const sharedScores = (() => {
  const { projectUrl, publishableKey } = document.currentScript.dataset;
  if (!projectUrl && !publishableKey) return null;

  let loading;
  function client() {
    if (!loading) {
      loading = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js';
        script.integrity = 'sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p';
        script.crossOrigin = 'anonymous';
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
      }).then(() => window.supabase.createClient(projectUrl, publishableKey, {
        auth: { detectSessionInUrl: false }
      })).catch(error => {
        loading = null;
        throw error;
      });
    }
    return loading;
  }

  async function submit(name, points) {
    const db = await client();
    const { data, error } = await db.auth.getSession();
    if (error) throw error;
    if (!data.session) {
      const login = await db.auth.signInAnonymously();
      if (login.error) throw login.error;
    }
    await db.rpc('submit_sauna_score', { p_name: name, p_points: points }).throwOnError();
  }
  async function list(weekly) {
    const db = await client();
    const { data } = await db.rpc('sauna_leaderboard', { p_weekly: weekly }).throwOnError();
    return data;
  }
  return { submit, list };
})();
