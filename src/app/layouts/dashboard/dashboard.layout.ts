import { Component, signal, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LanguageService } from '../../core/services/language.service';
import { ThemeService } from '../../core/services/theme.service';
import { AuthService } from '../../pages/auth/services/auth.service';
import { Router } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-dashboard-layout',
    standalone: true,
    imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule, TranslateModule],
    templateUrl: './dashboard.layout.html',
    styleUrls: ['./dashboard.layout.scss']
})
export class DashboardLayoutComponent {
    public langService = inject(LanguageService);
    public themeService = inject(ThemeService);
    private authService = inject(AuthService);
    private router = inject(Router);

    isSidebarCollapsed = signal(false);
    isMobileSidebarOpen = signal(false);

    toggleSidebar() {
        this.isSidebarCollapsed.set(!this.isSidebarCollapsed());
    }

    toggleMobileSidebar() {
        this.isMobileSidebarOpen.set(!this.isMobileSidebarOpen());
    }

    closeMobileSidebar() {
        this.isMobileSidebarOpen.set(false);
    }

    logout() {
        this.authService.logout();
        this.router.navigate(['/auth/login']);
    }
}
