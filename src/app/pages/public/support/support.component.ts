
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SeoService } from '../../../core/seo/services/seo.service';
import { SupportTicketsComponent } from './components/support-tickets/support-tickets.component';
import { SupportFaqComponent } from './components/support-faq/support-faq.component';
import { LanguageService } from '../../../core/services/language.service';

@Component({
    selector: 'app-support',
    standalone: true,
    imports: [
        CommonModule,
        SupportTicketsComponent,
        SupportFaqComponent,
        TranslateModule
    ],
    templateUrl: './support.component.html',
    styleUrls: ['./support.component.scss']
})
export class SupportComponent implements OnInit {
    private seoService = inject(SeoService);
    private translateService = inject(TranslateService);
    public langService = inject(LanguageService);

    activeTab: 'ticket' | 'faq' = 'ticket';

    ngOnInit() {
        this.seoService.setSeoData({
            title: this.translateService.instant('SUPPORT.TITLE'),
            description: this.translateService.instant('SUPPORT.SUBTITLE'),
            keywords: 'support, help, contact, faq, customer service, e-store'
        });
    }

    setActiveTab(tab: 'ticket' | 'faq') {
        this.activeTab = tab;
    }
}
