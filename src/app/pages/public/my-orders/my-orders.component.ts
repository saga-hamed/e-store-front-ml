import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RouterModule } from '@angular/router';
import { MyOrdersService, MyOrderDto, OrderStatus } from './my-orders.service';
import { AuthService } from '../../auth/services/auth.service';
import { SeoService } from '../../../core/seo/services/seo.service';
import { environment } from '../../../../environments/environment';
import { finalize } from 'rxjs';

@Component({
    selector: 'app-my-orders',
    standalone: true,
    imports: [CommonModule, RouterModule, TranslateModule],
    templateUrl: './my-orders.component.html',
    styleUrls: ['./my-orders.component.scss']
})
export class MyOrdersComponent implements OnInit {
    private ordersService = inject(MyOrdersService);
    private authService = inject(AuthService);
    private seoService = inject(SeoService);
    private translateService = inject(TranslateService);
    protected Math = Math;

    orders = signal<MyOrderDto[]>([]);
    totalRecords = signal(0);
    loading = signal(true);
    isAuthenticated = false;

    currentPage = 1;
    pageSize = 8;

    // Expanded order tracking
    expandedOrderId: number | null = null;

    statusConfig = [
        { value: OrderStatus.Pending, label: 'ORDERS.ORDER_STATUS_PENDING', color: '#f59e0b', icon: 'ri-time-pro-line', description: 'ORDERS.STATUS_DESC_PENDING' },
        { value: OrderStatus.Paid, label: 'ORDERS.ORDER_STATUS_PAID', color: '#10b981', icon: 'ri-money-dollar-circle-fill', description: 'ORDERS.STATUS_DESC_PAID' },
        { value: OrderStatus.Processing, label: 'ORDERS.ORDER_STATUS_PROCESSING', color: '#6366f1', icon: 'ri-settings-3-fill', description: 'ORDERS.STATUS_DESC_PROCESSING' },
        { value: OrderStatus.Shipped, label: 'ORDERS.ORDER_STATUS_SHIPPED', color: '#8b5cf6', icon: 'ri-truck-fill', description: 'ORDERS.STATUS_DESC_SHIPPED' },
        { value: OrderStatus.Delivered, label: 'ORDERS.ORDER_STATUS_DELIVERED', color: '#059669', icon: 'ri-checkbox-circle-fill', description: 'ORDERS.STATUS_DESC_DELIVERED' },
        { value: OrderStatus.Cancelled, label: 'ORDERS.ORDER_STATUS_CANCELLED', color: '#ef4444', icon: 'ri-close-circle-fill', description: 'ORDERS.STATUS_DESC_CANCELLED' },
        { value: OrderStatus.Refunded, label: 'ORDERS.ORDER_STATUS_REFUNDED', color: '#64748b', icon: 'ri-refund-2-fill', description: 'ORDERS.STATUS_DESC_REFUNDED' },
        { value: OrderStatus.PaymentFailed, label: 'ORDERS.ORDER_STATUS_PAYMENT_FAILED', color: '#b91c1c', icon: 'ri-error-warning-fill', description: 'ORDERS.STATUS_DESC_PAY_FAILED' }
    ];

    ngOnInit(): void {
        this.seoService.setSeoData({
            title: this.translateService.instant('ORDERS.TITLE'),
            description: this.translateService.instant('ORDERS.SUBTITLE'),
            keywords: this.translateService.instant('ORDERS.SEO_KEYWORDS')
        });

        this.isAuthenticated = this.authService.isAuthenticated();
        if (this.isAuthenticated) {
            this.loadOrders();
        } else {
            this.loading.set(false);
        }
    }

    loadOrders(): void {
        this.loading.set(true);
        this.ordersService.getMyOrders(this.currentPage, this.pageSize)
            .pipe(finalize(() => this.loading.set(false)))
            .subscribe({
                next: (res) => {
                    this.orders.set(res.data);
                    this.totalRecords.set(res.totalRecords);
                },
                error: (err) => console.error('Failed to load orders', err)
            });
    }

    onPageChange(page: number): void {
        this.currentPage = page;
        this.loadOrders();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    toggleOrder(orderId: number): void {
        this.expandedOrderId = this.expandedOrderId === orderId ? null : orderId;
    }

    getStatusLabel(status: OrderStatus): string {
        return this.statusConfig.find(s => s.value === status)?.label || this.translateService.instant('COMMON.UNKNOWN');
    }

    getStatusColor(status: OrderStatus): string {
        return this.statusConfig.find(s => s.value === status)?.color || '#94a3b8';
    }

    getStatusIcon(status: OrderStatus): string {
        return this.statusConfig.find(s => s.value === status)?.icon || 'ri-question-line';
    }

    getStatusDescription(status: OrderStatus): string {
        return this.statusConfig.find(s => s.value === status)?.description || '';
    }

    resolveImageUrl(url: string | undefined): string {
        if (!url) return '';
        if (url.startsWith('http')) return url;
        const baseUrl = environment.backendUrl.endsWith('/') ? environment.backendUrl.slice(0, -1) : environment.backendUrl;
        const normalizedUrl = url.startsWith('/') ? url : `/${url}`;
        return `${baseUrl}${normalizedUrl}`;
    }

    get totalPages(): number {
        return Math.ceil(this.totalRecords() / this.pageSize);
    }

    get pages(): number[] {
        const total = this.totalPages;
        const current = this.currentPage;
        const pages: number[] = [];
        const maxVisible = 5;

        let start = Math.max(1, current - Math.floor(maxVisible / 2));
        let end = Math.min(total, start + maxVisible - 1);
        start = Math.max(1, end - maxVisible + 1);

        for (let i = start; i <= end; i++) {
            pages.push(i);
        }
        return pages;
    }

    getTimeAgo(dateStr: string): string {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return this.translateService.instant('COMMON.TODAY');
        if (diffDays === 1) return this.translateService.instant('COMMON.YESTERDAY');
        if (diffDays < 7) return this.translateService.instant('COMMON.DAYS_AGO', { value: diffDays });
        if (diffDays < 30) return this.translateService.instant('COMMON.WEEKS_AGO', { value: Math.floor(diffDays / 7) });
        if (diffDays < 365) return this.translateService.instant('COMMON.MONTHS_AGO', { value: Math.floor(diffDays / 30) });
        return this.translateService.instant('COMMON.YEARS_AGO', { value: Math.floor(diffDays / 365) });
    }
}
