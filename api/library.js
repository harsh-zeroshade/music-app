import supabase from './db-client.js';

const KINDS = { likes: 'like', downloads: 'download', recent: 'recent' };
const POST_KINDS = ['like', 'download', 'recent'];

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Sign in required' });
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Invalid or expired session' });

    if (req.method === 'GET') {
      const kind = KINDS[req.query.type];
      if (!kind) return res.status(400).json({ error: 'type must be likes, downloads or recent' });
      const { data, error } = await supabase
        .from('library_items')
        .select('*')
        .eq('user_id', user.id)
        .eq('kind', kind)
        .order('created_at', { ascending: false })
        .order('id', { ascending: false })
        .limit(300);
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const { kind, track } = req.body || {};
      if (!POST_KINDS.includes(kind)) return res.status(400).json({ error: 'Invalid kind' });
      if (!track || typeof track.id !== 'number') return res.status(400).json({ error: 'Invalid track' });

      // upsert: remove any existing copy, then insert fresh (keeps recency order correct)
      await supabase
        .from('library_items')
        .delete()
        .eq('user_id', user.id)
        .eq('kind', kind)
        .eq('track_id', track.id);

      const { data, error } = await supabase
        .from('library_items')
        .insert({ user_id: user.id, kind, track_id: track.id, track })
        .select()
        .single();
      if (error) throw error;

      // keep the recent shelf capped at 50 entries
      if (kind === 'recent') {
        const { data: older } = await supabase
          .from('library_items')
          .select('id')
          .eq('user_id', user.id)
          .eq('kind', 'recent')
          .order('created_at', { ascending: false })
          .order('id', { ascending: false })
          .range(50, 250);
        if (older && older.length) {
          await supabase.from('library_items').delete().in('id', older.map((r) => r.id));
        }
      }
      return res.status(201).json(data);
    }

    if (req.method === 'DELETE') {
      const kind = String(req.query.kind || '');
      const trackId = Number(req.query.trackId);
      if (!POST_KINDS.includes(kind) || !trackId) {
        return res.status(400).json({ error: 'kind and trackId are required' });
      }
      const { error } = await supabase
        .from('library_items')
        .delete()
        .eq('user_id', user.id)
        .eq('kind', kind)
        .eq('track_id', trackId);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
