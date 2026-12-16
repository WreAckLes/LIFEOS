import { requireSupabase } from '../lib/supabase.js';

const OPPORTUNITY_SELECT = `
  id, title, organisation_name, opp_type, location, work_mode,
  description, closing_date, is_demo, is_active, is_published,
  organisation_id, posted_by,
  opportunity_skills (
    skill_id,
    skills ( id, name, category )
  )
`;

async function currentUserId() {
  const { data, error } = await requireSupabase().auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Sign in is required for this action.');
  return data.user.id;
}


function mapOpportunity(row) {
  return {
    id: row.id,
    title: row.title,
    organisation: row.organisation_name,
    type: row.opp_type,
    location: row.location,
    workMode: row.work_mode,
    description: row.description,
    closingDate: row.closing_date,
    isDemo: row.is_demo,
    skills: (row.opportunity_skills || [])
      .map((entry) => entry.skills)
      .filter(Boolean)
      .map((skill) => ({ id: skill.id, name: skill.name, category: skill.category })),
  };
}

export const authApi = {
  async getSession() {
    const { data, error } = await requireSupabase().auth.getSession();
    if (error) throw error;
    return data.session;
  },

  async signUp({ email, password, fullName, username, accountType = 'Student', location = 'South Africa' }) {
    const { data, error } = await requireSupabase().auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          username: username?.trim().toLowerCase() || null,
          account_type: accountType,
          location: location.trim() || 'South Africa',
        },
      },
    });
    if (error) throw error;
    return data;
  },

  async signIn({ email, password }) {
    const { data, error } = await requireSupabase().auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async signOut() {
    const { error } = await requireSupabase().auth.signOut();
    if (error) throw error;
  },

  onAuthStateChange(callback) {
    const { data } = requireSupabase().auth.onAuthStateChange((event, session) => callback(event, session));
    return () => data.subscription.unsubscribe();
  },
};

export const profileApi = {
  async getMine() {
    const userId = await currentUserId();
    const { data, error } = await requireSupabase()
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) throw error;
    return data;
  },

  async updateMine(changes) {
    const allowed = ['full_name', 'username', 'account_type', 'bio', 'headline', 'location', 'avatar_url', 'interests', 'preferred_types', 'visibility', 'onboarding_step', 'notification_prefs'];
    const payload = Object.fromEntries(Object.entries(changes).filter(([key]) => allowed.includes(key)));
    const { data, error } = await requireSupabase()
      .from('profiles')
      .update(payload)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  },
};

export const skillApi = {
  async list() {
    const { data, error } = await requireSupabase().from('skills').select('id, name, category').order('name');
    if (error) throw error;
    return data || [];
  },
};

export const opportunityApi = {
  async list({ search = '', type = 'All types', limit = 50 } = {}) {
    let query = requireSupabase()
      .from('opportunities')
      .select(OPPORTUNITY_SELECT)
      .eq('is_active', true)
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(Math.min(Math.max(limit, 1), 100));

    if (type !== 'All types') query = query.eq('opp_type', type);

    const { data, error } = await query;
    if (error) throw error;
    const mapped = (data || []).map(mapOpportunity);
    const term = search.trim().toLocaleLowerCase();
    if (!term) return mapped;
    return mapped.filter((item) =>
      [item.title, item.organisation, item.location, item.description, ...item.skills.map((skill) => skill.name)]
        .filter(Boolean)
        .some((value) => value.toLocaleLowerCase().includes(term)),
    );
  },
};

export const savedOpportunityApi = {
  async listMine() {
    const { data, error } = await requireSupabase()
      .from('saved_opportunities')
      .select(`created_at, opportunity_id, opportunities (${OPPORTUNITY_SELECT})`)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).filter((row) => row.opportunities).map((row) => ({
      savedAt: row.created_at,
      ...mapOpportunity(row.opportunities),
    }));
  },

  async save(opportunityId) {
    const userId = await currentUserId();
    const { error } = await requireSupabase()
      .from('saved_opportunities')
      .upsert({ user_id: userId, opportunity_id: opportunityId }, { onConflict: 'user_id,opportunity_id', ignoreDuplicates: true });
    if (error) throw error;
  },

  async remove(opportunityId) {
    const { error } = await requireSupabase()
      .from('saved_opportunities')
      .delete()
      .eq('opportunity_id', opportunityId);
    if (error) throw error;
  },
};

export const applicationApi = {
  async listMine() {
    const { data, error } = await requireSupabase()
      .from('applications')
      .select(`id, opportunity_id, status, notes, created_at, updated_at, opportunities (${OPPORTUNITY_SELECT})`)
      .order('updated_at', { ascending: false });
    if (error) throw error;
    return (data || []).map((row) => ({
      id: row.id,
      opportunityId: row.opportunity_id,
      status: row.status,
      notes: row.notes,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      opportunity: row.opportunities ? mapOpportunity(row.opportunities) : null,
    }));
  },

  async upsert({ opportunityId, status = 'Interested', notes = '' }) {
    if (notes.length > 2000) throw new Error('Application notes must be 2,000 characters or fewer.');
    const userId = await currentUserId();
    const { data, error } = await requireSupabase()
      .from('applications')
      .upsert(
        { user_id: userId, opportunity_id: opportunityId, status, notes },
        { onConflict: 'user_id,opportunity_id' },
      )
      .select('*')
      .single();
    if (error) throw error;
    return data;
  },

  async updateStatus(applicationId, status) {
    const { data, error } = await requireSupabase()
      .from('applications')
      .update({ status })
      .eq('id', applicationId)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  },
};

export const userSkillApi = {
  async listMine() {
    const { data, error } = await requireSupabase()
      .from('user_skills')
      .select('skill_id, source, created_at, skills ( id, name, category )')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map((row) => ({
      skillId: row.skill_id,
      source: row.source,
      createdAt: row.created_at,
      skill: row.skills,
    }));
  },

  async add(skillId) {
    const userId = await currentUserId();
    const { error } = await requireSupabase()
      .from('user_skills')
      .upsert({ user_id: userId, skill_id: skillId, source: 'self' }, { onConflict: 'user_id,skill_id' });
    if (error) throw error;
  },

  async remove(skillId) {
    const { error } = await requireSupabase()
      .from('user_skills')
      .delete()
      .eq('skill_id', skillId)
      .eq('source', 'self');
    if (error) throw error;
  },
};

export const educationApi = {
  async listMine() {
    const { data, error } = await requireSupabase().from('education').select('*').order('start_year', { ascending: false });
    if (error) throw error;
    return data || [];
  },
  async create(values) {
    const userId = await currentUserId();
    const { data, error } = await requireSupabase().from('education').insert({ ...values, user_id: userId }).select('*').single();
    if (error) throw error;
    return data;
  },
  async update(id, values) {
    const { data, error } = await requireSupabase().from('education').update(values).eq('id', id).select('*').single();
    if (error) throw error;
    return data;
  },
  async remove(id) {
    const { error } = await requireSupabase().from('education').delete().eq('id', id);
    if (error) throw error;
  },
};

export const experienceApi = {
  async listMine() {
    const { data, error } = await requireSupabase().from('experience').select('*').order('start_date', { ascending: false });
    if (error) throw error;
    return data || [];
  },
  async create(values) {
    const userId = await currentUserId();
    const { data, error } = await requireSupabase().from('experience').insert({ ...values, user_id: userId }).select('*').single();
    if (error) throw error;
    return data;
  },
  async update(id, values) {
    const { data, error } = await requireSupabase().from('experience').update(values).eq('id', id).select('*').single();
    if (error) throw error;
    return data;
  },
  async remove(id) {
    const { error } = await requireSupabase().from('experience').delete().eq('id', id);
    if (error) throw error;
  },
};
