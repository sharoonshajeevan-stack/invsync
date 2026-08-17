/**
 * InvSync Pro - Supabase Configuration
 * 
 * You can set your credentials below, or configure them dynamically
 * from the app UI via the "Supabase Settings" modal.
 */

window.INVSYNC_SUPABASE_CONFIG = {
  // Replace with your Supabase Project URL (e.g., https://xyzcompany.supabase.co)
  url: localStorage.getItem('invsync_supabase_url') || '',

  // Replace with your Supabase Public Anon Key (found in Project Settings > API)
  anonKey: localStorage.getItem('invsync_supabase_key') || '',

  // Set to true when connected with real credentials
  get isConfigured() {
    return Boolean(this.url && this.anonKey && this.url.startsWith('https://') && this.anonKey.length > 20);
  }
};
