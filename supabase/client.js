/**
 * InvSync Pro - Supabase Client SDK & Data Access Layer
 * Lumina Enterprise Architecture
 */

(function () {
  'use strict';

  // Demo Fallback Data (Used when Supabase credentials are not yet entered)
  const DEMO_INVENTORY = [
    { id: '1', sku: 'SKU-MBP-16', name: 'MacBook Pro 16" M3 Max', category: 'Hardware', status: 'In Stock', quantity: 45, unit_price: 3499.00, location: 'Zone A - Shelf 04', assigned_to: 'Engineering Team' },
    { id: '2', sku: 'SKU-IPH-15', name: 'iPhone 15 Pro Enterprise', category: 'Mobile Devices', status: 'In Stock', quantity: 120, unit_price: 1199.00, location: 'Zone B - Locker 12', assigned_to: 'Sales Department' },
    { id: '3', sku: 'SKU-MON-4K', name: 'Dell UltraSharp 32" 4K', category: 'Displays', status: 'In Stock', quantity: 88, unit_price: 899.00, location: 'Zone A - Shelf 08', assigned_to: 'Design Studio' },
    { id: '4', sku: 'SKU-SRV-R7', name: 'Dell PowerEdge R760 Rack Server', category: 'Servers & Infrastructure', status: 'Low Stock', quantity: 4, unit_price: 12500.00, location: 'Server Room Beta', assigned_to: 'IT Infrastructure' },
    { id: '5', sku: 'SKU-SWT-48', name: 'Cisco Catalyst 48-Port PoE Switch', category: 'Networking', status: 'In Stock', quantity: 24, unit_price: 4200.00, location: 'Zone C - Rack 02', assigned_to: 'Network Operations' },
    { id: '6', sku: 'SKU-NV-A100', name: 'NVIDIA A100 Tensor Core GPU 80GB', category: 'Accelerators', status: 'Low Stock', quantity: 6, unit_price: 14500.00, location: 'High-Sec Vault 1', assigned_to: 'AI Research Lab' },
    { id: '7', sku: 'SKU-YUB-5C', name: 'YubiKey 5C NFC Security Key', category: 'Security Tokens', status: 'In Stock', quantity: 350, unit_price: 55.00, location: 'Zone D - Drawer 01', assigned_to: 'All Staff' }
  ];

  const DEMO_ATTENDANCE = [
    { id: '1', employee_name: 'Alex Rivera', employee_role: 'Lead Architect', department: 'Engineering', date: new Date().toISOString().split('T')[0], check_in: '08:45 AM', check_out: '05:30 PM', status: 'Present', location: 'HQ - Floor 4' },
    { id: '2', employee_name: 'Elena Rostova', employee_role: 'Operations Director', department: 'Logistics', date: new Date().toISOString().split('T')[0], check_in: '09:02 AM', check_out: '--', status: 'Present', location: 'HQ - Floor 2' },
    { id: '3', employee_name: 'Marcus Vance', employee_role: 'Security Specialist', department: 'SecOps', date: new Date().toISOString().split('T')[0], check_in: '08:30 AM', check_out: '05:00 PM', status: 'Present', location: 'Data Center 1' },
    { id: '4', employee_name: 'Sarah Chen', employee_role: 'Inventory Manager', department: 'Warehouse', date: new Date().toISOString().split('T')[0], check_in: '09:18 AM', check_out: '--', status: 'Late', location: 'Warehouse A' },
    { id: '5', employee_name: 'David Kim', employee_role: 'Procurement Lead', department: 'Finance', date: new Date().toISOString().split('T')[0], check_in: '--', check_out: '--', status: 'On Leave', location: 'Remote' }
  ];

  class InvSyncDatabase {
    constructor() {
      this.client = null;
      this.initClient();
    }

    initClient() {
      const config = window.INVSYNC_SUPABASE_CONFIG || {};
      if (config.isConfigured && window.supabase && typeof window.supabase.createClient === 'function') {
        try {
          this.client = window.supabase.createClient(config.url, config.anonKey, {
            auth: {
              persistSession: true,
              autoRefreshToken: true
            }
          });
          console.log('%c[InvSync] Connected to Supabase Cloud: ' + config.url, 'color: #c5fe32; font-weight: bold;');
        } catch (err) {
          console.error('[InvSync] Failed to initialize Supabase client:', err);
          this.client = null;
        }
      } else {
        this.client = null;
      }
    }

    isLive() {
      return Boolean(this.client);
    }

    saveCredentials(url, anonKey) {
      if (!url || !anonKey) {
        localStorage.removeItem('invsync_supabase_url');
        localStorage.removeItem('invsync_supabase_key');
      } else {
        localStorage.setItem('invsync_supabase_url', url.trim());
        localStorage.setItem('invsync_supabase_key', anonKey.trim());
      }
      if (window.INVSYNC_SUPABASE_CONFIG) {
        window.INVSYNC_SUPABASE_CONFIG.url = url ? url.trim() : '';
        window.INVSYNC_SUPABASE_CONFIG.anonKey = anonKey ? anonKey.trim() : '';
      }
      this.initClient();
    }

    // ==========================================
    // AUTHENTICATION METHODS
    // ==========================================
    async signUp(email, password, metadata = {}) {
      if (this.isLive()) {
        const { data, error } = await this.client.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: metadata.fullName || email.split('@')[0],
              role: metadata.role || 'admin',
              department: metadata.department || 'Operations'
            }
          }
        });
        if (error) throw error;
        return data;
      } else {
        // Simulated local signup
        const mockUser = {
          id: 'mock-' + Date.now(),
          email,
          user_metadata: {
            full_name: metadata.fullName || email.split('@')[0],
            role: metadata.role || 'admin',
            department: metadata.department || 'Operations'
          }
        };
        localStorage.setItem('invsync_demo_user', JSON.stringify(mockUser));
        localStorage.setItem('invsync_role', mockUser.user_metadata.role);
        return { user: mockUser, session: { access_token: 'demo-token' } };
      }
    }

    async signIn(email, password) {
      if (this.isLive()) {
        const { data, error } = await this.client.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
        
        // Fetch or sync profile
        if (data.user) {
          const { data: profile } = await this.client
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();
          
          if (profile && profile.role) {
            localStorage.setItem('invsync_role', profile.role);
          } else if (data.user.user_metadata && data.user.user_metadata.role) {
            localStorage.setItem('invsync_role', data.user.user_metadata.role);
          }
        }
        return data;
      } else {
        // Demo sign in
        const selectedRole = localStorage.getItem('invsync_role') || 'admin';
        const mockUser = {
          id: 'demo-user-1',
          email,
          user_metadata: {
            full_name: selectedRole === 'employee' ? 'Alex Rivera' : 'Administrator',
            role: selectedRole,
            department: selectedRole === 'employee' ? 'Engineering' : 'Executive'
          }
        };
        localStorage.setItem('invsync_demo_user', JSON.stringify(mockUser));
        return { user: mockUser, session: { access_token: 'demo-token' } };
      }
    }

    async signOut() {
      if (this.isLive()) {
        await this.client.auth.signOut();
      }
      localStorage.removeItem('invsync_demo_user');
      localStorage.removeItem('invsync_role');
      window.location.href = 'index.html';
    }

    async getUser() {
      if (this.isLive()) {
        const { data: { user } } = await this.client.auth.getUser();
        return user;
      } else {
        const saved = localStorage.getItem('invsync_demo_user');
        return saved ? JSON.parse(saved) : null;
      }
    }

    async resetPassword(email) {
      if (this.isLive()) {
        const { data, error } = await this.client.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + '/resetpassword.html'
        });
        if (error) throw error;
        return data;
      } else {
        return { message: 'Reset email sent in demo mode' };
      }
    }

    async updatePassword(newPassword) {
      if (this.isLive()) {
        const { data, error } = await this.client.auth.updateUser({
          password: newPassword
        });
        if (error) throw error;
        return data;
      } else {
        return { message: 'Password updated in demo mode' };
      }
    }

    // ==========================================
    // INVENTORY DATABASE METHODS
    // ==========================================
    async getInventory() {
      if (this.isLive()) {
        const { data, error } = await this.client
          .from('inventory')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        return data && data.length > 0 ? data : DEMO_INVENTORY;
      } else {
        const saved = localStorage.getItem('invsync_local_inventory');
        return saved ? JSON.parse(saved) : DEMO_INVENTORY;
      }
    }

    async addInventoryItem(item) {
      if (this.isLive()) {
        const { data, error } = await this.client
          .from('inventory')
          .insert([item])
          .select()
          .single();
        if (error) throw error;
        return data;
      } else {
        const current = await this.getInventory();
        const newItem = { id: 'local-' + Date.now(), ...item, created_at: new Date().toISOString() };
        current.unshift(newItem);
        localStorage.setItem('invsync_local_inventory', JSON.stringify(current));
        return newItem;
      }
    }

    // ==========================================
    // ATTENDANCE DATABASE METHODS
    // ==========================================
    async getAttendance() {
      if (this.isLive()) {
        const { data, error } = await this.client
          .from('attendance')
          .select('*')
          .order('date', { ascending: false });
        if (error) throw error;
        return data && data.length > 0 ? data : DEMO_ATTENDANCE;
      } else {
        const saved = localStorage.getItem('invsync_local_attendance');
        return saved ? JSON.parse(saved) : DEMO_ATTENDANCE;
      }
    }

    async recordAttendance(record) {
      if (this.isLive()) {
        const { data, error } = await this.client
          .from('attendance')
          .insert([record])
          .select()
          .single();
        if (error) throw error;
        return data;
      } else {
        const current = await this.getAttendance();
        const newRecord = { id: 'local-' + Date.now(), ...record, date: new Date().toISOString().split('T')[0] };
        current.unshift(newRecord);
        localStorage.setItem('invsync_local_attendance', JSON.stringify(current));
        return newRecord;
      }
    }

    // ==========================================
    // PURCHASES & INVOICES
    // ==========================================
    async getPurchases() {
      if (this.isLive()) {
        const { data, error } = await this.client
          .from('purchases')
          .select('*')
          .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
      } else {
        return [];
      }
    }
  }

  // Expose global instance
  window.InvSyncDB = new InvSyncDatabase();
})();
