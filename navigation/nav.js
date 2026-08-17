/**
 * InvSync Pro - Universal Navigation & App Router
 * Lumina Enterprise Design System with Supabase Cloud Integration
 */

(function () {
  'use strict';

  const APP_PAGES = [
    {
      category: "Main Workspaces",
      items: [
        { name: "Global Dashboard", file: "admindashboard.html", icon: "dashboard", desc: "Enterprise metrics, live telemetry & distribution", badge: "Admin", badgeType: "violet" },
        { name: "My Dashboard", file: "userdashboard.html", icon: "person", desc: "Alex's assigned assets, devices & requests", badge: "Personal", badgeType: "violet" }
      ]
    },
    {
      category: "Operations & Assets",
      items: [
        { name: "Asset Catalog", file: "inventory.html", icon: "inventory_2", desc: "Hardware, licenses, warehouse stock & status", badge: "4.8k", badgeType: "lime" },
        { name: "Attendance & Leaves", file: "attendance.html", icon: "calendar_today", desc: "Workforce logs, check-ins & leave approvals", badge: "12 Today", badgeType: "lime" },
        { name: "Direct Purchase Entry", file: "purchase.html", icon: "shopping_cart", desc: "Procurement requisition & vendor draft", badge: "Draft", badgeType: "violet" },
        { name: "Invoice Details", file: "invoice.html", icon: "receipt_long", desc: "Supplier invoice documentation & billing", badge: "INV-001", badgeType: "violet" }
      ]
    },
    {
      category: "Finance & Accounting",
      items: [
        { name: "Cost Accounting", file: "costaccounting.html", icon: "analytics", desc: "Interactive asset valuation & depreciation", badge: "Live", badgeType: "lime" },
        { name: "Standard Accounting", file: "accounting.html", icon: "account_balance", desc: "Static balance sheets & ledger entries" }
      ]
    },
    {
      category: "Access & Configuration",
      items: [
        { name: "Role Selector", file: "index.html", icon: "badge", desc: "First entry point: Select Admin or Employee role", badge: "Entry", badgeType: "violet" },
        { name: "Profile Setup", file: "profile.html", icon: "manage_accounts", desc: "Account preferences, department & security" },
        { name: "Sign In", file: "signin.html", icon: "login", desc: "Authentication gateway" },
        { name: "Create Account", file: "signup.html", icon: "person_add", desc: "New enterprise user registration" },
        { name: "Forgot Password", file: "forgotpassword.html", icon: "lock_reset", desc: "Password recovery request" },
        { name: "Reset Password", file: "resetpassword.html", icon: "key", desc: "Set new credentials" }
      ]
    }
  ];

  const currentFile = (function () {
    const path = window.location.pathname.split('/').pop().toLowerCase();
    if (!path || path === '' || path === '/') return 'index.html';
    return path;
  })();

  const isAuthPage = [
    'index.html',
    'selectrole.html',
    'signin.html',
    'signup.html',
    'profile.html',
    'forgotpassword.html',
    'resetpassword.html'
  ].includes(currentFile);

  function getFlatPages() {
    const flat = [];
    APP_PAGES.forEach(group => {
      group.items.forEach(item => {
        flat.push({ ...item, group: group.category });
      });
    });
    return flat;
  }

  function initApp() {
    ensureIcons();
    ensureSupabaseSDK();
    if (isAuthPage) {
      initAuthPageNav();
    } else {
      initDashboardNav();
    }
    initCommandPalette();
    initSupabaseModal();
    initGlobalShortcuts();
    wireInteractiveLinks();
    updateUserDisplay();
  }

  function ensureIcons() {
    if (!document.querySelector('link[href*="Material+Symbols+Outlined"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap';
      document.head.appendChild(link);
    }
  }

  function ensureSupabaseSDK() {
    if (!window.supabase) {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      s.onload = () => {
        if (!document.querySelector('script[src*="supabase/config.js"]')) {
          const cfg = document.createElement('script');
          cfg.src = 'supabase/config.js';
          cfg.onload = () => {
            const clt = document.createElement('script');
            clt.src = 'supabase/client.js';
            document.head.appendChild(clt);
          };
          document.head.appendChild(cfg);
        }
      };
      document.head.appendChild(s);
    }
  }

  /* ==========================================================================
     DASHBOARD / APP NAVIGATION (Sidebar + Header + Switcher)
     ========================================================================== */
  function initDashboardNav() {
    renderSidebar();
    enhanceHeader();
  }

  function renderSidebar() {
    const existingNavs = document.querySelectorAll('nav.fixed, nav.w-\\[260px\\], aside');
    existingNavs.forEach(n => {
      if (n.classList.contains('w-[260px]') || n.classList.contains('left-0') || n.tagName === 'ASIDE') {
        n.remove();
      }
    });

    let overlay = document.getElementById('inv-mobile-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'inv-mobile-overlay';
      document.body.appendChild(overlay);
      overlay.addEventListener('click', () => toggleMobileSidebar(false));
    }

    let navSectionsHTML = '';
    APP_PAGES.forEach((section) => {
      const visibleItems = section.items.filter(item => !['signup.html', 'forgotpassword.html', 'resetpassword.html', 'selectrole.html'].includes(item.file));
      if (visibleItems.length === 0) return;

      navSectionsHTML += `<div class="inv-nav-section-title">${section.category}</div>`;
      navSectionsHTML += `<div class="flex flex-col gap-1 px-2 mb-2">`;
      visibleItems.forEach(item => {
        const isActive = currentFile === item.file || (item.file === 'index.html' && (currentFile === 'index.html' || currentFile === 'selectrole.html'));
        const activeClass = isActive ? 'active' : '';
        const badgeHTML = item.badge 
          ? `<span class="inv-nav-badge ${item.badgeType === 'lime' ? 'inv-nav-badge-lime' : 'inv-nav-badge-violet'}">${item.badge}</span>` 
          : '';

        navSectionsHTML += `
          <a href="${item.file}" class="inv-nav-item ${activeClass}" title="${item.desc}">
            <span class="material-symbols-outlined text-[20px]">${item.icon}</span>
            <span class="truncate">${item.name}</span>
            ${badgeHTML}
          </a>
        `;
      });
      navSectionsHTML += `</div>`;
    });

    const isConnected = window.INVSYNC_SUPABASE_CONFIG && window.INVSYNC_SUPABASE_CONFIG.isConfigured;

    const sidebarHTML = `
      <aside id="inv-sidebar" class="fixed left-0 top-0 h-screen w-[260px] bg-surface dark:bg-surface border-r border-outline-variant/30 flex flex-col z-50 transition-all duration-300" style="background: #121414;">
        <!-- Brand Header -->
        <div class="flex items-center justify-between px-4 pt-5 pb-4 border-b border-white/5">
          <a href="admindashboard.html" class="flex items-center gap-3 text-on-surface hover:opacity-90 transition-opacity">
            <div class="w-9 h-9 rounded-lg bg-primary-container/30 border border-primary/40 flex items-center justify-center shadow-[0_0_15px_rgba(125,57,235,0.3)]">
              <span class="material-symbols-outlined text-primary text-xl" style="font-variation-settings: 'FILL' 1;">inventory_2</span>
            </div>
            <div>
              <div class="text-[16px] font-headline-md font-bold tracking-tight text-on-surface leading-tight">InvSync Pro</div>
              <div class="text-[11px] font-label-sm text-outline tracking-wider uppercase">Enterprise</div>
            </div>
          </a>
          <button id="inv-sidebar-close-btn" class="md:hidden text-on-surface-variant hover:text-on-surface p-1 rounded-lg">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <!-- Quick Action / Command Palette Trigger -->
        <div class="px-3 pt-4 pb-2 space-y-2">
          <button id="inv-quick-search-btn" class="w-full bg-surface-container hover:bg-surface-container-high border border-white/10 hover:border-primary/40 text-on-surface-variant hover:text-on-surface text-label-md py-2 px-3 rounded-lg flex items-center justify-between transition-all group">
            <div class="flex items-center gap-2">
              <span class="material-symbols-outlined text-primary text-[18px] group-hover:scale-110 transition-transform">search</span>
              <span class="text-xs">Quick Search...</span>
            </div>
            <kbd class="text-[10px] font-label-sm bg-black/40 border border-white/10 px-1.5 py-0.5 rounded text-outline group-hover:text-primary">Ctrl K</kbd>
          </button>

          <!-- Supabase Status Badge -->
          <button id="inv-sidebar-sb-badge" class="w-full inv-sb-badge ${isConnected ? 'connected' : 'demo'} flex items-center justify-between py-1.5 px-3">
            <div class="flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full ${isConnected ? 'bg-secondary animate-pulse' : 'bg-primary'}"></span>
              <span class="text-[11px]">${isConnected ? 'Supabase Connected' : 'Connect Supabase'}</span>
            </div>
            <span class="material-symbols-outlined text-[14px]">tune</span>
          </button>
        </div>

        <!-- Navigation Scroll Area -->
        <div class="flex-1 overflow-y-auto inv-nav-scroll py-2">
          ${navSectionsHTML}
        </div>

        <!-- Footer / User Status & Logout -->
        <div class="p-3 border-t border-white/5 bg-surface-container-lowest/50">
          <div class="flex items-center justify-between gap-2 p-2 rounded-lg bg-white/[0.03] border border-white/5">
            <a href="profile.html" class="flex items-center gap-2.5 min-w-0 hover:opacity-80 transition-opacity">
              <div id="inv-user-avatar" class="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-primary font-bold text-xs">
                AR
              </div>
              <div class="min-w-0">
                <div id="inv-user-name" class="text-xs font-semibold text-on-surface truncate">Alex Rivera</div>
                <div id="inv-user-role" class="text-[10px] font-label-sm text-secondary truncate">● System Admin</div>
              </div>
            </a>
            <a href="index.html" class="text-error hover:bg-error/10 p-1.5 rounded-lg transition-colors" title="Switch Role / Sign Out">
              <span class="material-symbols-outlined text-[18px]">logout</span>
            </a>
          </div>
        </div>
      </aside>
    `;

    const existingSidebar = document.getElementById('inv-sidebar');
    if (existingSidebar) existingSidebar.remove();
    
    document.body.insertAdjacentHTML('afterbegin', sidebarHTML);

    const closeBtn = document.getElementById('inv-sidebar-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', () => toggleMobileSidebar(false));

    const searchBtn = document.getElementById('inv-quick-search-btn');
    if (searchBtn) searchBtn.addEventListener('click', () => openCommandPalette());

    const sbBadge = document.getElementById('inv-sidebar-sb-badge');
    if (sbBadge) sbBadge.addEventListener('click', () => openSupabaseModal());
  }

  function enhanceHeader() {
    let header = document.querySelector('header');
    if (!header) {
      header = document.createElement('header');
      header.className = 'fixed top-0 right-0 w-full md:w-[calc(100%-260px)] z-40 bg-surface/80 dark:bg-surface/80 backdrop-blur-xl border-b border-outline-variant flex justify-between items-center h-16 px-4 md:px-6';
      const main = document.querySelector('main') || document.body;
      main.parentNode.insertBefore(header, main);
    } else {
      header.classList.add('fixed', 'top-0', 'right-0', 'w-full', 'md:w-[calc(100%-260px)]', 'z-40', 'backdrop-blur-xl');
    }

    let leftContainer = header.querySelector('div:first-child');
    if (!leftContainer || leftContainer === header.lastElementChild) {
      leftContainer = document.createElement('div');
      leftContainer.className = 'flex items-center gap-3';
      header.prepend(leftContainer);
    } else {
      leftContainer.classList.add('flex', 'items-center', 'gap-3');
    }

    if (!document.getElementById('inv-mobile-hamburger')) {
      const burgerBtn = document.createElement('button');
      burgerBtn.id = 'inv-mobile-hamburger';
      burgerBtn.className = 'md:hidden p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-white/5 transition-colors';
      burgerBtn.innerHTML = '<span class="material-symbols-outlined text-2xl">menu</span>';
      burgerBtn.addEventListener('click', () => toggleMobileSidebar(true));
      leftContainer.prepend(burgerBtn);
    }

    let rightContainer = header.querySelector('div:last-child');
    if (!rightContainer || rightContainer === leftContainer) {
      rightContainer = document.createElement('div');
      rightContainer.className = 'flex items-center gap-3';
      header.appendChild(rightContainer);
    } else {
      rightContainer.classList.add('flex', 'items-center', 'gap-3');
    }

    // Add Universal Page Switcher Dropdown in Header
    if (!document.getElementById('inv-page-switcher-wrapper')) {
      const isConnected = window.INVSYNC_SUPABASE_CONFIG && window.INVSYNC_SUPABASE_CONFIG.isConfigured;
      const switcherHTML = `
        <div id="inv-page-switcher-wrapper" class="flex items-center gap-2">
          <!-- Header Supabase Badge -->
          <button id="inv-header-sb-badge" class="hidden sm:inline-flex inv-sb-badge ${isConnected ? 'connected' : 'demo'}" title="Supabase Database Status">
            <span class="w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-secondary' : 'bg-primary'}"></span>
            <span>${isConnected ? 'Supabase Live' : 'Demo DB'}</span>
          </button>

          <!-- Jump To Page Button -->
          <div class="relative">
            <button id="inv-page-switcher-btn" class="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-container border border-white/10 hover:border-primary/40 text-on-surface hover:text-primary transition-all text-xs font-label-md">
              <span class="material-symbols-outlined text-primary text-[18px]">layers</span>
              <span class="hidden sm:inline">Jump to Page</span>
              <span class="material-symbols-outlined text-[14px]">expand_more</span>
            </button>
            <div id="inv-page-switcher-dropdown" class="inv-dropdown-menu">
              <div class="px-3 py-2 text-[11px] font-label-sm text-outline uppercase tracking-wider border-b border-white/10 mb-1 flex justify-between items-center">
                <span>All Webapp Pages</span>
                <span class="text-[10px] text-secondary">14 Pages</span>
              </div>
              ${generatePageSwitcherItems()}
            </div>
          </div>
        </div>
      `;
      rightContainer.insertAdjacentHTML('afterbegin', switcherHTML);

      const switcherBtn = document.getElementById('inv-page-switcher-btn');
      const switcherDropdown = document.getElementById('inv-page-switcher-dropdown');
      if (switcherBtn && switcherDropdown) {
        switcherBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          switcherDropdown.classList.toggle('show');
        });

        document.addEventListener('click', (e) => {
          if (!switcherBtn.contains(e.target) && !switcherDropdown.contains(e.target)) {
            switcherDropdown.classList.remove('show');
          }
        });
      }

      const headerSbBadge = document.getElementById('inv-header-sb-badge');
      if (headerSbBadge) {
        headerSbBadge.addEventListener('click', () => openSupabaseModal());
      }
    }
  }

  function generatePageSwitcherItems() {
    let html = '';
    APP_PAGES.forEach(group => {
      html += `<div class="px-3 pt-2.5 pb-1 text-[10px] font-label-sm text-outline uppercase tracking-wider">${group.category}</div>`;
      group.items.forEach(item => {
        const isActive = currentFile === item.file;
        const activeClass = isActive ? 'active' : '';
        html += `
          <a href="${item.file}" class="inv-dropdown-item ${activeClass}">
            <span class="material-symbols-outlined text-[18px] ${isActive ? 'text-primary' : 'text-on-surface-variant'}">${item.icon}</span>
            <div class="flex-1 min-w-0">
              <div class="truncate font-medium">${item.name}</div>
              <div class="text-[10px] text-outline truncate">${item.file}</div>
            </div>
            ${item.badge ? `<span class="inv-nav-badge ${item.badgeType === 'lime' ? 'inv-nav-badge-lime' : 'inv-nav-badge-violet'}">${item.badge}</span>` : ''}
          </a>
        `;
      });
    });
    return html;
  }

  function toggleMobileSidebar(open) {
    const sidebar = document.getElementById('inv-sidebar');
    const overlay = document.getElementById('inv-mobile-overlay');
    if (!sidebar || !overlay) return;

    if (open) {
      sidebar.classList.add('open');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    } else {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  /* ==========================================================================
     AUTHENTICATION & ONBOARDING PAGE TOP BAR
     ========================================================================== */
  function initAuthPageNav() {
    if (document.getElementById('inv-auth-bar')) return;

    const pageTitle = (function() {
      const match = getFlatPages().find(p => p.file === currentFile);
      return match ? match.name : 'Authentication';
    })();

    const barHTML = `
      <div id="inv-auth-bar" class="inv-auth-topbar">
        <a href="index.html" class="flex items-center gap-2 text-on-surface hover:text-primary transition-colors text-xs font-semibold">
          <div class="w-6 h-6 rounded bg-primary-container/40 flex items-center justify-center">
            <span class="material-symbols-outlined text-primary text-[16px]">inventory_2</span>
          </div>
          <span>InvSync Pro</span>
        </a>
        <span class="text-white/20">|</span>
        <span class="text-[11px] font-label-sm text-outline">${pageTitle}</span>
        <span class="text-white/20">|</span>
        <button id="inv-auth-sb-btn" class="inv-sb-badge text-[10px] px-2 py-0.5" title="Configure Supabase Database">
          <span class="material-symbols-outlined text-[12px] text-secondary">database</span>
          <span>Database</span>
        </button>
        <span class="text-white/20">|</span>
        <div class="relative">
          <button id="inv-auth-switcher-btn" class="flex items-center gap-1 text-[11px] font-label-md text-secondary hover:underline cursor-pointer">
            <span>Jump to App</span>
            <span class="material-symbols-outlined text-[14px]">expand_more</span>
          </button>
          <div id="inv-auth-switcher-dropdown" class="inv-dropdown-menu" style="left: -120px; top: calc(100% + 12px);">
            <div class="px-3 py-2 text-[11px] font-label-sm text-outline uppercase tracking-wider border-b border-white/10 mb-1">
              Select Any Page
            </div>
            ${generatePageSwitcherItems()}
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('afterbegin', barHTML);

    const btn = document.getElementById('inv-auth-switcher-btn');
    const dropdown = document.getElementById('inv-auth-switcher-dropdown');
    if (btn && dropdown) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('show');
      });
      document.addEventListener('click', (e) => {
        if (!btn.contains(e.target) && !dropdown.contains(e.target)) {
          dropdown.classList.remove('show');
        }
      });
    }

    const sbBtn = document.getElementById('inv-auth-sb-btn');
    if (sbBtn) sbBtn.addEventListener('click', () => openSupabaseModal());
  }

  /* ==========================================================================
     SUPABASE CONNECTION MODAL
     ========================================================================== */
  function initSupabaseModal() {
    if (document.getElementById('inv-supabase-modal')) return;

    const savedUrl = localStorage.getItem('invsync_supabase_url') || '';
    const savedKey = localStorage.getItem('invsync_supabase_key') || '';

    const modalHTML = `
      <div id="inv-supabase-modal">
        <div class="inv-sb-modal-box">
          <!-- Modal Header -->
          <div class="flex items-center justify-between p-5 border-b border-white/10 bg-surface-container">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <span class="material-symbols-outlined text-xl">database</span>
              </div>
              <div>
                <h3 class="text-headline-md text-base font-bold text-on-surface">Supabase Cloud Connection</h3>
                <p class="text-xs text-outline">PostgreSQL Database & Authentication</p>
              </div>
            </div>
            <button id="inv-sb-close-btn" class="text-on-surface-variant hover:text-on-surface p-1 rounded-lg">
              <span class="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-5 space-y-4 max-h-[75vh] overflow-y-auto inv-nav-scroll">
            <p class="text-xs text-on-surface-variant leading-relaxed">
              Connect your Supabase project by entering your <strong>Project URL</strong> and <strong>Anon Public Key</strong> (found in your Supabase Dashboard under <em>Project Settings &gt; API</em>).
            </p>

            <div class="space-y-3">
              <div>
                <label class="block text-xs font-label-md text-on-surface-variant mb-1">Project URL</label>
                <input 
                  type="url" 
                  id="inv-sb-url-input" 
                  value="${savedUrl}" 
                  placeholder="https://your-project.supabase.co" 
                  class="w-full bg-black/40 border border-outline-variant focus:border-primary rounded-lg px-3 py-2 text-xs text-on-surface placeholder:text-outline/60 outline-none"
                />
              </div>

              <div>
                <label class="block text-xs font-label-md text-on-surface-variant mb-1">Anon Public Key</label>
                <textarea 
                  id="inv-sb-key-input" 
                  rows="3" 
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." 
                  class="w-full bg-black/40 border border-outline-variant focus:border-primary rounded-lg px-3 py-2 text-xs text-on-surface font-mono placeholder:text-outline/60 outline-none"
                >${savedKey}</textarea>
              </div>
            </div>

            <!-- SQL Schema Tip -->
            <div class="p-3 rounded-lg bg-surface-container border border-white/5 space-y-2">
              <div class="flex items-center gap-2 text-xs font-semibold text-secondary">
                <span class="material-symbols-outlined text-sm">code</span>
                <span>Database Schema Ready</span>
              </div>
              <p class="text-[11px] text-outline leading-normal">
                Execute the pre-configured <code class="text-primary">supabase/schema.sql</code> script in your Supabase SQL Editor to set up all tables, RLS policies, and triggers automatically.
              </p>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="flex items-center justify-between p-4 border-t border-white/10 bg-surface-container-lowest">
            <button id="inv-sb-clear-btn" class="text-xs text-error hover:underline">
              Clear &amp; Use Demo
            </button>
            <div class="flex items-center gap-2">
              <button id="inv-sb-cancel-btn" class="px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/5 text-xs text-on-surface-variant">
                Cancel
              </button>
              <button id="inv-sb-save-btn" class="px-4 py-1.5 rounded-lg bg-primary text-on-primary font-bold text-xs hover:shadow-[0_0_15px_rgba(211,187,255,0.4)] transition-all flex items-center gap-1.5">
                <span class="material-symbols-outlined text-sm">check</span>
                <span>Save &amp; Connect</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    const modal = document.getElementById('inv-supabase-modal');
    const closeBtn = document.getElementById('inv-sb-close-btn');
    const cancelBtn = document.getElementById('inv-sb-cancel-btn');
    const clearBtn = document.getElementById('inv-sb-clear-btn');
    const saveBtn = document.getElementById('inv-sb-save-btn');

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeSupabaseModal();
    });

    if (closeBtn) closeBtn.addEventListener('click', closeSupabaseModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeSupabaseModal);

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (window.InvSyncDB) {
          window.InvSyncDB.saveCredentials('', '');
        }
        document.getElementById('inv-sb-url-input').value = '';
        document.getElementById('inv-sb-key-input').value = '';
        closeSupabaseModal();
        window.location.reload();
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const url = document.getElementById('inv-sb-url-input').value.trim();
        const key = document.getElementById('inv-sb-key-input').value.trim();
        if (window.InvSyncDB) {
          window.InvSyncDB.saveCredentials(url, key);
        }
        closeSupabaseModal();
        window.location.reload();
      });
    }
  }

  function openSupabaseModal() {
    const modal = document.getElementById('inv-supabase-modal');
    if (modal) modal.classList.add('open');
  }

  function closeSupabaseModal() {
    const modal = document.getElementById('inv-supabase-modal');
    if (modal) modal.classList.remove('open');
  }

  /* ==========================================================================
     COMMAND PALETTE (Ctrl+K / Search Modal)
     ========================================================================== */
  function initCommandPalette() {
    if (document.getElementById('inv-cmd-palette')) return;

    const modalHTML = `
      <div id="inv-cmd-palette">
        <div class="inv-cmd-box" id="inv-cmd-content">
          <!-- Search Header -->
          <div class="flex items-center gap-3 px-4 py-3.5 border-b border-white/10 bg-surface-container">
            <span class="material-symbols-outlined text-primary text-xl">search</span>
            <input 
              type="text" 
              id="inv-cmd-input" 
              placeholder="Search all 14 pages, dashboards, invoices... (Press ESC to close)" 
              class="w-full bg-transparent border-none outline-none text-on-surface font-body-md text-sm placeholder:text-outline focus:ring-0"
              autocomplete="off"
            />
            <kbd class="text-[10px] font-label-sm bg-black/40 border border-white/10 px-2 py-1 rounded text-outline">ESC</kbd>
          </div>

          <!-- Quick Results List -->
          <div id="inv-cmd-results" class="max-h-[380px] overflow-y-auto inv-nav-scroll p-2">
            <!-- Dynamically populated -->
          </div>

          <!-- Footer Tips -->
          <div class="flex items-center justify-between px-4 py-2.5 border-t border-white/5 bg-surface-container-lowest text-[11px] font-label-sm text-outline">
            <div class="flex items-center gap-3">
              <span><kbd class="bg-black/30 px-1 py-0.5 rounded text-primary">↑</kbd> <kbd class="bg-black/30 px-1 py-0.5 rounded text-primary">↓</kbd> Navigate</span>
              <span><kbd class="bg-black/30 px-1 py-0.5 rounded text-primary">↵</kbd> Open Page</span>
            </div>
            <span class="text-secondary">InvSync Pro Navigation</span>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    const palette = document.getElementById('inv-cmd-palette');
    const input = document.getElementById('inv-cmd-input');

    palette.addEventListener('click', (e) => {
      if (e.target === palette) closeCommandPalette();
    });

    input.addEventListener('input', () => {
      renderCommandResults(input.value.trim().toLowerCase());
    });

    input.addEventListener('keydown', (e) => {
      const items = Array.from(document.querySelectorAll('.inv-cmd-item'));
      if (items.length === 0) return;

      const activeIdx = items.findIndex(el => el.classList.contains('active-item'));

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIdx = (activeIdx + 1) % items.length;
        items.forEach(el => el.classList.remove('active-item', 'bg-primary-container/20'));
        items[nextIdx].classList.add('active-item', 'bg-primary-container/20');
        items[nextIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIdx = (activeIdx - 1 + items.length) % items.length;
        items.forEach(el => el.classList.remove('active-item', 'bg-primary-container/20'));
        items[prevIdx].classList.add('active-item', 'bg-primary-container/20');
        items[prevIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const target = activeIdx >= 0 ? items[activeIdx] : items[0];
        if (target) {
          window.location.href = target.getAttribute('data-href');
        }
      } else if (e.key === 'Escape') {
        closeCommandPalette();
      }
    });
  }

  function renderCommandResults(query) {
    const resultsContainer = document.getElementById('inv-cmd-results');
    if (!resultsContainer) return;

    const all = getFlatPages();
    const filtered = query
      ? all.filter(p => p.name.toLowerCase().includes(query) || p.desc.toLowerCase().includes(query) || p.file.toLowerCase().includes(query) || p.group.toLowerCase().includes(query))
      : all;

    if (filtered.length === 0) {
      resultsContainer.innerHTML = `
        <div class="py-8 text-center text-on-surface-variant font-body-md text-sm">
          <span class="material-symbols-outlined text-3xl text-outline mb-2">search_off</span>
          <div>No matching pages found for "<span class="text-primary">${query}</span>"</div>
        </div>
      `;
      return;
    }

    let html = '';
    filtered.forEach((p, idx) => {
      const isSelected = idx === 0;
      html += `
        <div 
          data-href="${p.file}"
          class="inv-cmd-item flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all hover:bg-white/5 ${isSelected ? 'active-item bg-primary-container/20 border border-primary/30' : 'border border-transparent'}"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0">
              <span class="material-symbols-outlined text-lg">${p.icon}</span>
            </div>
            <div class="min-w-0">
              <div class="text-sm font-semibold text-on-surface flex items-center gap-2">
                <span>${p.name}</span>
                <span class="text-[10px] font-label-sm text-outline font-normal">(${p.file})</span>
              </div>
              <div class="text-xs text-on-surface-variant truncate">${p.desc}</div>
            </div>
          </div>
          <div class="shrink-0 flex items-center gap-2">
            <span class="text-[10px] font-label-sm text-outline bg-black/30 px-2 py-0.5 rounded">${p.group}</span>
            <span class="material-symbols-outlined text-outline text-sm">chevron_right</span>
          </div>
        </div>
      `;
    });

    resultsContainer.innerHTML = html;

    resultsContainer.querySelectorAll('.inv-cmd-item').forEach(el => {
      el.addEventListener('click', () => {
        window.location.href = el.getAttribute('data-href');
      });
    });
  }

  function openCommandPalette() {
    const palette = document.getElementById('inv-cmd-palette');
    const input = document.getElementById('inv-cmd-input');
    if (!palette || !input) return;

    renderCommandResults('');
    palette.classList.add('open');
    input.value = '';
    setTimeout(() => input.focus(), 50);
  }

  function closeCommandPalette() {
    const palette = document.getElementById('inv-cmd-palette');
    if (palette) palette.classList.remove('open');
  }

  function initGlobalShortcuts() {
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const palette = document.getElementById('inv-cmd-palette');
        if (palette && palette.classList.contains('open')) {
          closeCommandPalette();
        } else {
          openCommandPalette();
        }
      }
      if (e.key === 'Escape') {
        closeCommandPalette();
        toggleMobileSidebar(false);
      }
    });

    document.querySelectorAll('input[placeholder*="Search" i]').forEach(inp => {
      if (inp.id !== 'inv-cmd-input') {
        inp.addEventListener('click', (e) => {
          e.preventDefault();
          openCommandPalette();
        });
      }
    });
  }

  function updateUserDisplay() {
    const role = localStorage.getItem('invsync_role') || 'admin';
    const userRoleEl = document.getElementById('inv-user-role');
    const userNameEl = document.getElementById('inv-user-name');
    const userAvatarEl = document.getElementById('inv-user-avatar');

    if (userNameEl && userRoleEl && userAvatarEl) {
      if (role === 'employee') {
        userNameEl.textContent = 'Alex Rivera';
        userRoleEl.textContent = '● Lead Architect';
        userAvatarEl.textContent = 'AR';
      } else {
        userNameEl.textContent = 'Administrator';
        userRoleEl.textContent = '● System Admin';
        userAvatarEl.textContent = 'AD';
      }
    }
  }

  /* ==========================================================================
     INTER-PAGE ACTION & BUTTON WIRING (Auth, Setup, Invoices)
     ========================================================================== */
  function wireInteractiveLinks() {
    if (currentFile === 'index.html' || currentFile === 'selectrole.html') {
      const continueBtn = document.getElementById('continue-btn') ||
        Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Continue') || b.textContent.includes('Proceed'));
      if (continueBtn) {
        continueBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const role = localStorage.getItem('invsync_role') || 'admin';
          window.location.href = `signin.html?role=${role}`;
        });
      }
    }

    if (currentFile === 'signin.html') {
      const forgotLink = document.querySelector('a[href*="forgotpassword"], a:contains("Forgot password")') ||
        Array.from(document.querySelectorAll('a')).find(a => a.textContent.includes('Forgot password'));
      if (forgotLink) forgotLink.href = 'forgotpassword.html';

      const createLink = Array.from(document.querySelectorAll('a')).find(a => a.textContent.includes('Request Access') || a.textContent.includes('Create Account'));
      if (createLink) createLink.href = 'signup.html';
    }

    if (currentFile === 'signup.html') {
      const signinLink = Array.from(document.querySelectorAll('a')).find(a => a.textContent.includes('Sign in') || a.textContent.includes('Log in'));
      if (signinLink) signinLink.href = 'signin.html';

      const submitBtn = document.querySelector('button[type="submit"], button.btn-primary') ||
        Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Create') || b.textContent.includes('Sign Up'));
      if (submitBtn) {
        submitBtn.addEventListener('click', async (e) => {
          e.preventDefault();
          const emailInput = document.querySelector('input[type="email"]');
          const passInput = document.querySelector('input[type="password"]');
          const nameInput = document.querySelector('input[name*="name" i]') || document.querySelector('input[placeholder*="name" i]');
          
          if (emailInput && passInput && window.InvSyncDB) {
            try {
              await window.InvSyncDB.signUp(emailInput.value, passInput.value, {
                fullName: nameInput ? nameInput.value : '',
                role: localStorage.getItem('invsync_role') || 'admin'
              });
            } catch (err) {
              console.warn('[InvSync] SignUp notice:', err.message);
            }
          }
          window.location.href = 'index.html';
        });
      }
    }

    if (currentFile === 'profile.html') {
      const saveBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Save') || b.textContent.includes('Complete') || b.textContent.includes('Continue'));
      if (saveBtn) {
        saveBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const role = localStorage.getItem('invsync_role') || 'admin';
          window.location.href = role === 'employee' ? 'userdashboard.html' : 'admindashboard.html';
        });
      }
    }

    if (currentFile === 'forgotpassword.html') {
      const backLink = Array.from(document.querySelectorAll('a, button')).find(el => el.textContent.includes('Login') || el.textContent.includes('Sign In') || el.textContent.includes('Back'));
      if (backLink) {
        if (backLink.tagName === 'A') backLink.href = 'signin.html';
        else backLink.addEventListener('click', () => window.location.href = 'signin.html');
      }

      const resetBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Send') || b.textContent.includes('Reset') || b.textContent.includes('Submit'));
      if (resetBtn) {
        resetBtn.addEventListener('click', async (e) => {
          e.preventDefault();
          const emailInp = document.querySelector('input[type="email"]');
          if (emailInp && window.InvSyncDB) {
            try {
              await window.InvSyncDB.resetPassword(emailInp.value);
            } catch (err) {
              console.warn('[InvSync] Password reset notice:', err.message);
            }
          }
          window.location.href = 'resetpassword.html';
        });
      }
    }

    if (currentFile === 'resetpassword.html') {
      const returnBtn = Array.from(document.querySelectorAll('a, button')).find(el => el.textContent.includes('Return to Login') || el.textContent.includes('Sign In'));
      if (returnBtn) {
        if (returnBtn.tagName === 'A') returnBtn.href = 'signin.html';
        else returnBtn.addEventListener('click', () => window.location.href = 'signin.html');
      }
    }

    if (currentFile === 'invoice.html') {
      const closeBtn = document.querySelector('button[aria-label="Close"]') ||
        Array.from(document.querySelectorAll('button')).find(b => b.innerHTML.includes('close'));
      if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
          e.preventDefault();
          window.location.href = 'admindashboard.html';
        });
      }
    }
  }

  // Initialize on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
