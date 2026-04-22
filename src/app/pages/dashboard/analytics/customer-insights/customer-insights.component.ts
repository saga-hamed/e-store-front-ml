import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { AnalyticsDashboardService } from '../../../../core/services/analytics.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-customer-insights',
    standalone: true,
    imports: [CommonModule, DecimalPipe, TranslateModule],
    templateUrl: './customer-insights.component.html',
    styleUrls: ['./customer-insights.component.scss']
})
export class CustomerInsightsComponent implements OnInit {
    private analyticsService = inject(AnalyticsDashboardService);
    private cdr = inject(ChangeDetectorRef);

    isLoading = true;
    sentiment: any[] = [];
    segments: any[] = [];

    ngOnInit() {
        this.loadData();
    }

    loadData() {
        this.isLoading = true;
        this.analyticsService.getComprehensiveAnalytics(1, 1).subscribe({
            next: (res: any) => {
                if (res.isSuccess && res.data) {
                    const segmentMap: {[key: string]: string} = {
                        '0': 'New / Casual',
                        '1': 'Loyal High-Spenders',
                        '2': 'At-Risk / Inactive'
                    };
                    this.sentiment = res.data.sentiment || [];
                    this.segments = (res.data.segments || []).map((s: any) => ({
                        ...s,
                        segment: segmentMap[s.segment] || `Segment ${s.segment}`
                    }));
                }
                this.isLoading = false;
                this.cdr.detectChanges();
            },
            error: (err) => {
                console.error('Failed to load insights', err);
                this.isLoading = false;
                this.cdr.detectChanges();
            }
        });
    }

    getSentimentIcon(label: string): string {
        switch (label.toLowerCase()) {
            case 'positive': return 'ri-emotion-happy-line';
            case 'negative': return 'ri-emotion-unhappy-line';
            default: return 'ri-emotion-normal-line';
        }
    }
}
