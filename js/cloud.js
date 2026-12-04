/* TerraCity · nuvem (Supabase): login, sincronização do progresso e log de eventos.
   Sem js/config.js o jogo roda offline, só com o navegador. */
const Cloud = (() => {
  const cfg = window.TC_CONFIG;
  const enabled = !!(cfg && cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase);
  const sb = enabled ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  let user = null, pushT = null, flushT = null;
  const queue = [];

  async function init(onChange) {
    if (!sb) return null;
    const { data } = await sb.auth.getSession();
    user = data.session ? data.session.user : null;
    sb.auth.onAuthStateChange((_evt, session) => {
      const u = session ? session.user : null;
      const changed = (u && u.id) !== (user && user.id);
      user = u;
      if (changed) onChange(user);
    });
    return user;
  }

  async function signIn(email, password) {
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.user;
  }

  async function signUp(email, password, username) {
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { username }, emailRedirectTo: location.origin + location.pathname } });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    await flush();
    await sb.auth.signOut();
  }

  async function pull() {
    const { data, error } = await sb.from('progress').select('data, xp, updated_at').eq('user_id', user.id).maybeSingle();
    if (error) throw error;
    return data;
  }

  // O log completo vai para a tabela events; o snapshot leva só o estado do jogo
  function snapshot(S) {
    const copy = Object.assign({}, S);
    delete copy.log;
    return copy;
  }

  function push(S, now) {
    if (!user) return;
    clearTimeout(pushT);
    const send = async () => {
      const { error } = await sb.from('progress').upsert({
        user_id: user.id,
        data: snapshot(S),
        xp: S.xp,
        city_level: S.applied.reduce((a, b) => a + b, 0),
        updated_at: new Date().toISOString()
      });
      if (error) console.warn('[TerraCity] progresso não sincronizado:', error.message);
    };
    if (now) return send();
    pushT = setTimeout(send, 1500);
  }

  function event(type, payload) {
    if (!user) return;
    queue.push({ user_id: user.id, type, payload: payload || {} });
    clearTimeout(flushT);
    if (queue.length >= 25) flush(); else flushT = setTimeout(flush, 4000);
  }

  async function flush() {
    if (!user || !queue.length) return;
    const batch = queue.splice(0);
    const { error } = await sb.from('events').insert(batch);
    if (error) console.warn('[TerraCity] eventos não enviados:', error.message);
  }

  async function unlock(code) {
    if (!user) return;
    const { error } = await sb.from('achievements').upsert({ user_id: user.id, code }, { onConflict: 'user_id,code', ignoreDuplicates: true });
    if (error) console.warn('[TerraCity] conquista não registrada:', error.message);
  }

  async function events(days) {
    const since = new Date(Date.now() - days * 864e5).toISOString();
    const { data, error } = await sb.from('events').select('type, payload, created_at').gte('created_at', since).order('created_at').limit(10000);
    if (error) throw error;
    return data;
  }

  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });

  return { enabled, init, signIn, signUp, signOut, pull, push, event, flush, unlock, events, get user() { return user; } };
})();
window.Cloud = Cloud;
