import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { AnalyticsDashboardService } from '../../../../core/services/analytics.service';
import { EtlSyncLog } from '../../../../core/api/models/analytics.models';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-system-health',
    standalone: true,
    imports: [CommonModule, DatePipe, TranslateModule],
    templateUrl: './system-health.component.html',
    styleUrls: ['./system-health.component.scss']
})
export class SystemHealthComponent implements OnInit {
    private analyticsService = inject(AnalyticsDashboardService);
    private cdr = inject(ChangeDetectorRef);

    isLoading = true;
    isRefreshing = false;
    syncLogs: EtlSyncLog[] = [];

    ngOnInit() {
        this.loadLogs();
    }

    loadLogs() {
        this.isRefreshing = true;
        this.analyticsService.getComprehensiveAnalytics(1, 1).subscribe({
            next: (res: any) => {
                if (res.isSuccess && res.data) {
                    this.syncLogs = res.data.syncLogs || [];
                }
                this.isLoading = false;
                this.isRefreshing = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Failed to load logs', err);
                this.isLoading = false;
                this.isRefreshing = false;
                this.cdr.detectChanges();
            }
        });
    }

    triggerEtl() {
        this.isRefreshing = true;
        this.analyticsService.triggerEtl().subscribe({
            next: () => {
                setTimeout(() => this.loadLogs(), 2000);
            },
            error: (err) => {
                console.error('ETL trigger failed', err);
                this.isRefreshing = false;
                this.cdr.detectChanges();
            }
        });
    }

    getStatusClass(status: string): string {
        switch (status.toLowerCase()) {
            case 'completed': return 'status-success';
            case 'failed': return 'status-danger';
            case 'running': return 'status-warning';
            default: return 'status-neutral';
        }
    }

    getStatusIcon(status: string): string {
        switch (status.toLowerCase()) {
            case 'completed': return 'ri-checkbox-circle-line';
            case 'failed': return 'ri-error-warning-line';
            case 'running': return 'ri-loader-4-line';
            default: return 'ri-information-line';
        }
    }
}
