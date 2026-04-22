import { Component, inject, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../pages/auth/services/auth.service';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../core/services/language.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
    selector: 'app-admin-navbar',
    standalone: true,
    imports: [CommonModule, TranslateModule],
    template: `
    <header class="topbar-elite" [class.is-scrolled]="isScrolled()">
      <div class="topbar-inner">
        <!-- Dashboard Identity Section -->
        <div class="topbar-branding">
            <button class="menu-pill-trigger" (click)="toggleUserMenu()">
                <i class="ri-menu-unfold-line"></i>
            </button>
            <div class="header-titles">
                <span class="eyebrow">{{ 'NAVBAR.SUBTITLE' | translate }}</span>
                <h1 class="main-page-title">{{ 'NAVBAR.DASHBOARD' | translate }}</h1>
            </div>
        </div>

        <!-- Global Action Hub -->
        <div class="topbar-actions">
            <!-- Glassy Controls Group -->
            <div class="utility-controls hide-mobile">
                <button class="util-btn" (click)="themeService.toggleTheme()" [title]="'NAVBAR.SWITCH_THEME' | translate">
                    <i [class]="themeService.currentTheme === 'light' ? 'ri-moon-clear-line' : 'ri-sun-cloudy-line'"></i>
                </button>
                
                <div class="divider-line"></div>

                <div class="language-pill">
                    <button class="l-btn" [class.is-active]="currentLang() === 'en'" (click)="switchLang('en')">EN</button>
                    <button class="l-btn" [class.is-active]="currentLang() === 'ar'" (click)="switchLang('ar')">AR</button>
                </div>
            </div>

            <!-- Profile Chip (Interactive) -->
            <div class="user-chip" (click)="toggleUserMenu()">
                <div class="avatar-stack">
                    <div class="avatar-gradient"></div>
                    <span class="user-initials">AD</span>
                </div>
                <div class="user-meta-info hide-mobile">
                    <span class="name">{{ 'NAVBAR.ADMINISTRATOR' | translate }}</span>
                    <span class="rank">{{ 'NAVBAR.SYSTEM_ROOT' | translate }}</span>
                </div>
                <i class="ri-arrow-down-s-line chip-arrow"></i>
            </div>

            <!-- Enhanced Universal Logout -->
            <button class="exit-gate-btn hide-mobile" (click)="logout()" [title]="'NAVBAR.LOGOUT' | translate">
                <i class="ri-shut-down-line"></i>
                <span class="label-text">{{ 'NAVBAR.LOGOUT' | translate }}</span>
            </button>
        </div>
      </div>

      <!-- Professional Identity Canvas (Drawer) -->
      <div class="canvas-shroud" *ngIf="isUserMenuOpen()" (click)="closeUserMenu()"></div>
      <aside class="identity-canvas" [class.is-open]="isUserMenuOpen()">
          <div class="canvas-layout">
              <header class="canvas-head">
                  <button class="canvas-dismiss" (click)="closeUserMenu()">
                      <i class="ri-close-fill"></i>
                  </button>
                  <div class="identity-card">
                      <div class="card-avatar">AD</div>
                      <div class="card-details">
                          <h2>{{ 'NAVBAR.ADMINISTRATOR' | translate }}</h2>
                          <span class="status-badge">{{ 'NAVBAR.SYSTEM_ROOT' | translate }}</span>
                      </div>
                  </div>
              </header>

              <div class="canvas-body">
                  <!-- Navigation Section (Visible only on Mobile) -->
                  <section class="menu-cluster show-mobile-only">
                      <div class="cluster-title">{{ 'DASHBOARD.MAIN' | translate }}</div>
                      <div class="mobile-nav-stack">
                          <a routerLink="/dashboard" (click)="closeUserMenu()" class="m-nav-row">
                              <i class="ri-dashboard-line"></i> {{ 'DASHBOARD.DASHBOARD' | translate }}
                          </a>
                          <a routerLink="/dashboard/analytics/overview" (click)="closeUserMenu()" class="m-nav-row">
                              <i class="ri-brain-line"></i> {{ 'DASHBOARD.AI_ANALYTICS' | translate }}
                          </a>
                          <a routerLink="/dashboard/orders" (click)="closeUserMenu()" class="m-nav-row">
                              <i class="ri-shopping-cart-line"></i> {{ 'DASHBOARD.ORDERS' | translate }}
                          </a>
                          <a routerLink="/dashboard/products" (click)="closeUserMenu()" class="m-nav-row">
                              <i class="ri-shopping-bag-3-line"></i> {{ 'DASHBOARD.PRODUCTS' | translate }}
                          </a>
                      </div>
                  </section>

                  <!-- Global Settings Cluster -->
                  <section class="menu-cluster">
                      <div class="cluster-title">{{ 'DASHBOARD.SETTINGS' | translate }}</div>
                      
                      <button class="cluster-row" (click)="themeService.toggleTheme()">
                          <div class="row-icon">
                              <i [class]="themeService.currentTheme === 'light' ? 'ri-moon-line' : 'ri-sun-line'"></i>
                          </div>
                          <span class="row-label">{{ 'NAVBAR.SWITCH_THEME' | translate }}</span>
                      </button>

                      <div class="cluster-row static">
                          <div class="row-icon">
                              <i class="ri-earth-line"></i>
                          </div>
                          <span class="row-label">{{ 'NAVBAR.SWITCH_LANGUAGE' | translate }}</span>
                          <div class="row-actions">
                              <button (click)="switchLang('en')" [class.active]="currentLang() === 'en'">EN</button>
                              <button (click)="switchLang('ar')" [class.active]="currentLang() === 'ar'">AR</button>
                          </div>
                      </div>
                  </section>

                  <section class="menu-cluster show-mobile-only" style="margin-top: 2rem;">
                     <a routerLink="/" (click)="closeUserMenu()" class="cluster-row portal-btn">
                         <div class="row-icon"><i class="ri-external-link-line"></i></div>
                         <span class="row-label">{{ 'DASHBOARD.BACK_TO_SITE' | translate }}</span>
                     </a>
                  </section>
              </div>

              <footer class="canvas-footer">
                  <button class="global-exit-btn" (click)="logout()">
                      <i class="ri-shut-down-fill"></i>
                      <span>{{ 'NAVBAR.LOGOUT' | translate }}</span>
                  </button>
              </footer>
          </div>
      </aside>
    </header>
  `,
    styles: [`
    :host { 
        --nav-h: 95px; 
        font-family: 'Outfit', 'Cairo', sans-serif;
    }

    .topbar-elite {
        position: sticky;
        top: 0;
        height: var(--nav-h);
        z-index: 1000;
        background: var(--bg-primary); // Complete synchronization
        backdrop-filter: blur(40px) saturate(180%);
        border-bottom: 1px solid var(--border-soft, rgba(255, 255, 255, 0.05));
        transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        width: 100%;

        &::after {
            content: ''; position: absolute; bottom: -1px; left: 10%; right: 10%;
            height: 1px; background: linear-gradient(90deg, transparent, var(--accent, #6366f1), transparent);
            opacity: 0.15;
        }

        &.is-scrolled {
            height: 75px;
            background: var(--bg-primary); // Solid on scroll
            box-shadow: 0 10px 40px rgba(0,0,0,0.4);
        }

        :host-context([data-theme="light"]) & {
            background: #ffffff;
            border-bottom: 1px solid rgba(0, 0, 0, 0.04);
            &.is-scrolled { background: #ffffff; }
            &::after { opacity: 0.05; }
        }
    }

    .topbar-inner {
        height: 100%; padding: 0 3rem;
        display: flex; justify-content: space-between; align-items: center;
        gap: 2rem;
        flex-direction: row;
    }

    .topbar-branding {
        display: flex; align-items: center; gap: 2rem; flex: 1; min-width: 0; text-align: start;
    }

    .menu-pill-trigger {
        width: 48px; height: 48px;
        background: linear-gradient(135deg, var(--accent), #6366f1);
        border: none; border-radius: 16px;
        color: #fff; font-size: 1.6rem; cursor: pointer;
        display: none; align-items: center; justify-content: center;
        transition: 0.4s; box-shadow: 0 8px 20px rgba(99, 102, 241, 0.3);
        
        &:hover { transform: scale(1.05) rotate(5deg); }
        [dir="rtl"] & { i { transform: scaleX(-1); } }
    }

    .header-titles {
        display: flex; flex-direction: column; align-items: flex-start;
        .eyebrow { font-size: 0.7rem; font-weight: 850; color: var(--accent); text-transform: uppercase; letter-spacing: 0.2em; }
        .main-page-title { margin: 1px 0 0; font-size: 1.6rem; font-weight: 950; color: var(--text-primary); letter-spacing: -0.02em; }
    }

    .topbar-actions {
        display: flex; align-items: center; gap: 1.5rem;
    }

    .utility-controls {
        display: flex; align-items: center;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.06);
        padding: 5px; border-radius: 16px;
        [data-theme="light"] & { background: rgba(0,0,0,0.03); border-color: rgba(0,0,0,0.06); }
    }

    .util-btn {
        width: 38px; height: 38px;
        background: none; border: none; color: var(--text-primary); font-size: 1.3rem;
        cursor: pointer; display: flex; align-items: center; justify-content: center;
        border-radius: 12px; transition: 0.3s;
        &:hover { background: rgba(255, 255, 255, 0.06); color: var(--accent); [data-theme="light"] & { background: rgba(0,0,0,0.05); } }
    }

    .divider-line { width: 1px; height: 20px; background: rgba(255, 255, 255, 0.1); margin: 0 6px; [data-theme="light"] & { background: rgba(0,0,0,0.1); } }

    .language-pill { display: flex; gap: 4px; }
    .l-btn {
        padding: 5px 12px; font-size: 0.75rem; font-weight: 900;
        background: none; border: none; color: var(--text-muted);
        cursor: pointer; border-radius: 10px; transition: 0.4s;
        &.is-active { background: var(--accent); color: #fff; box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3); }
        &:hover:not(.is-active) { color: var(--text-primary); }
    }

    .user-chip {
        display: flex; align-items: center; gap: 0.8rem; padding: 6px; padding-inline-end: 14px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.05);
        border-radius: 50px; cursor: pointer; transition: 0.4s;
        [data-theme="light"] & { background: rgba(0,0,0,0.02); border-color: rgba(0,0,0,0.04); }

        .avatar-stack {
            position: relative; width: 40px; height: 40px;
            .avatar-gradient { position: absolute; inset: 0; background: linear-gradient(135deg, var(--accent), #6366f1); border-radius: 50%; }
            .user-initials { position: relative; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 900; font-size: 0.85rem; }
        }

        .user-meta-info {
            display: flex; flex-direction: column; text-align: start;
            .name { font-size: 0.9rem; font-weight: 850; color: var(--text-primary); }
            .rank { font-size: 0.65rem; font-weight: 700; color: var(--accent); text-transform: uppercase; letter-spacing: 0.05em; }
        }

        .chip-arrow { font-size: 1.25rem; color: #475569; transition: 0.4s; }

        &:hover {
            background: rgba(99, 102, 241, 0.1); border-color: rgba(99, 102, 241, 0.2);
            .chip-arrow { color: var(--accent); transform: translateY(2px); }
        }
    }

    .exit-gate-btn {
        height: 50px; padding: 0 1.5rem;
        background: rgba(239, 68, 68, 0.08);
        border: 1px solid rgba(239, 68, 68, 0.15);
        color: #ef4444; border-radius: 16px;
        display: flex; align-items: center; gap: 0.75rem;
        font-weight: 900; font-size: 0.9rem;
        cursor: pointer; transition: 0.4s;
        &:hover { background: #ef4444; color: #fff; box-shadow: 0 10px 30px rgba(239, 68, 68, 0.4); transform: translateY(-3px); }
    }

    /* Professional Identity Canvas (Drawer) */
    .canvas-shroud { position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(15px); z-index: 2000; animation: fadeIn 0.4s ease; }
    
    .identity-canvas {
        position: fixed; top: 0; inset-inline-end: 0; width: 380px; max-width: 92vw; height: 100vh;
        background: var(--bg-surface); z-index: 3000; 
        transform: translateX(calc(100% * var(--dir-factor, 1)));
        transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        box-shadow: 0 0 100px rgba(0, 0, 0, 0.7);
        border-inline-start: 1px solid var(--border-soft);

        --dir-factor: 1;
        [dir="rtl"] & { --dir-factor: -1; }
        &.is-open { transform: translateX(0); }
    }

    .canvas-layout { height: 100%; display: flex; flex-direction: column; }
    .canvas-head { padding: 4rem 2rem 3rem; position: relative; background: linear-gradient(to bottom, var(--accent-soft), transparent); text-align: start; }
    
    .canvas-dismiss {
        position: absolute; top: 1.5rem; inset-inline-end: 1.5rem; width: 44px; height: 44px;
        background: rgba(0, 0, 0, 0.05); border: none; color: var(--text-primary);
        border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.6rem;
        cursor: pointer; transition: 0.4s;
        &:hover { background: var(--status-error); color: #fff; transform: rotate(90deg); }
    }

    .card-avatar { width: 80px; height: 80px; background: linear-gradient(135deg, var(--accent), #818cf8); border-radius: 24px; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 2rem; font-weight: 950; margin-bottom: 1.5rem; box-shadow: 0 15px 35px var(--accent-glow); }
    .card-details {
        text-align: start;
        h2 { margin: 0; font-size: 1.6rem; color: var(--text-primary); font-weight: 950; }
        .status-badge { font-size: 0.75rem; font-weight: 800; color: var(--accent); text-transform: uppercase; letter-spacing: 0.15em; }
    }

    .canvas-body { flex: 1; padding: 2rem; overflow-y: auto; scrollbar-width: thin; scrollbar-color: var(--accent) transparent; }
    .menu-cluster { display: flex; flex-direction: column; gap: 1rem; margin-bottom: 2rem; }
    .cluster-title { font-size: 0.7rem; font-weight: 900; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.22em; margin-bottom: 0.5rem; text-align: start; }

    .cluster-row {
        display: flex; align-items: center; gap: 1.25rem; padding: 1.25rem;
        background: var(--bg-secondary); border: 1px solid var(--border-soft);
        border-radius: 22px; color: var(--text-secondary); cursor: pointer; transition: 0.4s;
        text-align: start; font-family: inherit; font-size: 1rem;
        
        .row-icon { width: 44px; height: 44px; background: var(--bg-primary); border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; color: var(--accent); transition: 0.4s; border: 1px solid var(--border-soft); }
        .row-label { font-weight: 800; flex: 1; color: var(--text-primary); }

        &:hover:not(.static) { 
            background: var(--accent-soft); border-color: var(--accent);
            transform: translateX(calc(8px * var(--dir-factor, 1))); 
            [dir="rtl"] & { --dir-factor: -1; }
            .row-icon { background: var(--accent); color: #fff; box-shadow: 0 8px 16px var(--accent-glow); }
        }

        &.portal-btn { background: var(--bg-primary); }
    }

    .mobile-nav-stack {
        display: flex; flex-direction: column; gap: 0.5rem;
    }

    .m-nav-row {
        display: flex; align-items: center; gap: 1rem; padding: 1.2rem;
        border-radius: 18px; color: var(--text-primary); font-weight: 750;
        text-decoration: none; transition: 0.3s;
        background: var(--bg-secondary); border: 1px solid var(--border-soft);
        i { font-size: 1.4rem; color: var(--accent); }
        &:hover { background: var(--accent-soft); border-color: var(--accent); }
    }

    .row-actions { display: flex; gap: 6px; background: var(--bg-primary); padding: 4px; border-radius: 12px; border: 1px solid var(--border-soft);
        button { border: none; background: none; color: var(--text-muted); padding: 8px 14px; font-weight: 950; font-size: 0.8rem; cursor: pointer; border-radius: 8px; transition: 0.3s;
            &.active { background: var(--accent); color: #fff; box-shadow: 0 4px 10px rgba(99, 102, 241, 0.4); }
        }
    }

    .canvas-footer { padding: 2rem; border-top: 1px solid var(--border-soft); }
    .global-exit-btn {
        width: 100%; padding: 1.25rem;
        background: var(--status-error-soft); border: 1px solid rgba(239, 68, 68, 0.2);
        color: var(--status-error); border-radius: 20px; display: flex; align-items: center; justify-content: center; gap: 1rem;
        font-weight: 950; font-size: 1.1rem; cursor: pointer; transition: 0.4s;
        &:hover { background: var(--status-error); color: #fff; box-shadow: 0 15px 35px rgba(239, 68, 68, 0.4); transform: translateY(-4px); }
    }

    .show-mobile-only { display: none; }

    @media (max-width: 1024px) {
        .hide-mobile { display: none !important; }
        .show-mobile-only { display: flex; }
        .menu-pill-trigger { display: flex; }
        .user-chip { padding: 0; background: none !important; border: none !important; padding-inline-end: 0; }
        .avatar-stack { width: 44px; height: 44px; }
        .identity-canvas { width: 100%; }
        .topbar-elite { height: 85px; }
        .canvas-head { padding-top: 5rem; }
    }

    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    `]
})
export class AdminNavbarComponent {
    @Output() menuClick = new EventEmitter<void>();
    authService = inject(AuthService);
    router = inject(Router);
    languageService = inject(LanguageService);
    themeService = inject(ThemeService);

    isUserMenuOpen = signal(false);
    isScrolled = signal(false);
    currentLang = this.languageService.currentLang;

    constructor() {
        if (typeof window !== 'undefined') {
            window.addEventListener('scroll', () => {
                this.isScrolled.set(window.scrollY > 40);
            });
        }
    }

    toggleUserMenu() {
        this.isUserMenuOpen.set(!this.isUserMenuOpen());
    }

    closeUserMenu() {
        this.isUserMenuOpen.set(false);
    }

    switchLang(lang: string) {
        this.languageService.setLanguage(lang);
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/auth/login']);
    }
}
