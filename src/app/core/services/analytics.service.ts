import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../api/models/api-response.model';
import {
    DashboardSummary,
    RevenueResponse,
    TopProductsResponse,
    ConversionMetrics,
    CategoryRevenue,
    CustomerGrowth,
    RecommendedProduct,
    TrackActivityRequest,
    PurchasePrediction,
    PaymentFailurePrediction,
    SalesForecast,
    ComprehensiveAnalytics
} from '../api/models/analytics.models';

@Injectable({
    providedIn: 'root'
})
export class AnalyticsDashboardService {
    private apiUrl = `${environment.apiUrl}/analytics`;
    private http = inject(HttpClient);

    getDashboardSummary(): Observable<ApiResponse<DashboardSummary>> {
        return this.http.get<ApiResponse<DashboardSummary>>(`${this.apiUrl}/dashboard`);
    }

    getComprehensiveAnalytics(topCount: number = 5, forecastDays: number = 14): Observable<ApiResponse<ComprehensiveAnalytics>> {
        const params = new HttpParams()
            .set('topProductsCount', topCount.toString())
            .set('forecastDays', forecastDays.toString());
        return this.http.get<ApiResponse<ComprehensiveAnalytics>>(`${this.apiUrl}/comprehensive`, { params });
    }

    getRevenue(date?: string, year?: number, month?: number): Observable<ApiResponse<RevenueResponse>> {
        let params = new HttpParams();
        if (date) params = params.set('date', date);
        if (year) params = params.set('year', year.toString());
        if (month) params = params.set('month', month.toString());

        return this.http.get<ApiResponse<RevenueResponse>>(`${this.apiUrl}/revenue`, { params });
    }

    getTopProducts(count: number = 10): Observable<ApiResponse<TopProductsResponse>> {
        const params = new HttpParams().set('count', count.toString());
        return this.http.get<ApiResponse<TopProductsResponse>>(`${this.apiUrl}/top-products`, { params });
    }

    getConversionMetrics(): Observable<ApiResponse<ConversionMetrics>> {
        return this.http.get<ApiResponse<ConversionMetrics>>(`${this.apiUrl}/conversion-rate`);
    }

    getCategoryPerformance(): Observable<ApiResponse<CategoryRevenue[]>> {
        return this.http.get<ApiResponse<CategoryRevenue[]>>(`${this.apiUrl}/category-performance`);
    }

    getCustomerGrowth(months: number = 12): Observable<ApiResponse<CustomerGrowth[]>> {
        const params = new HttpParams().set('months', months.toString());
        return this.http.get<ApiResponse<CustomerGrowth[]>>(`${this.apiUrl}/customer-growth`, { params });
    }

    // ─── ML Predictions ───

    getSalesForecast(days: number = 30): Observable<ApiResponse<SalesForecast[]>> {
        const params = new HttpParams().set('days', days.toString());
        return this.http.get<ApiResponse<SalesForecast[]>>(`${this.apiUrl}/sales-forecast`, { params });
    }

    getPurchasePrediction(userId: number): Observable<ApiResponse<PurchasePrediction>> {
        return this.http.get<ApiResponse<PurchasePrediction>>(`${this.apiUrl}/purchase-prediction/${userId}`);
    }

    getPaymentFailurePrediction(paymentMethod: string, amount: number, country: string, hour: number): Observable<ApiResponse<PaymentFailurePrediction>> {
        const params = new HttpParams()
            .set('paymentMethod', paymentMethod)
            .set('amount', amount.toString())
            .set('country', country)
            .set('hour', hour.toString());
        return this.http.get<ApiResponse<PaymentFailurePrediction>>(`${this.apiUrl}/payment-failure-prediction`, { params });
    }

    triggerEtl(): Observable<ApiResponse<void>> {
        return this.http.post<ApiResponse<void>>(`${this.apiUrl}/etl/trigger`, {});
    }
}

@Injectable({
    providedIn: 'root'
})
export class RecommendationService {
    private apiUrl = `${environment.apiUrl}/recommendations`;
    private http = inject(HttpClient);

    getRecommendations(count: number = 10): Observable<ApiResponse<RecommendedProduct[]>> {
        const params = new HttpParams().set('count', count.toString());
        return this.http.get<ApiResponse<RecommendedProduct[]>>(this.apiUrl, { params });
    }

    getCoPurchaseRecommendations(productId: number, count: number = 10): Observable<ApiResponse<RecommendedProduct[]>> {
        const params = new HttpParams().set('count', count.toString());
        return this.http.get<ApiResponse<RecommendedProduct[]>>(`${this.apiUrl}/product/${productId}`, { params });
    }
}

@Injectable({
    providedIn: 'root'
})
export class ActivityTrackingService {
    private apiUrl = `${environment.apiUrl}/analytics/track/batch`;
    private http = inject(HttpClient);
    private sessionId: string;

    private eventQueue: TrackActivityRequest[] = [];
    private flushInterval: any;

    constructor() {
        this.sessionId = this.getOrCreateSessionId();
        
        // Setup interval to flush batch every 5 seconds
        if (typeof window !== 'undefined') {
            this.flushInterval = setInterval(() => this.flushQueue(), 5000);
            window.addEventListener('beforeunload', () => this.flushQueue());
        }
    }

    trackEvent(event: TrackActivityRequest): void {
        const payload = {
            ...event,
            sessionId: event.sessionId || this.sessionId,
            deviceType: event.deviceType || this.detectDeviceType(),
            source: event.source || 'web'
        };

        this.eventQueue.push(payload);
        
        // If queue gets too large, flush immediately
        if (this.eventQueue.length >= 25) {
            this.flushQueue();
        }
    }

    private flushQueue(): void {
        if (this.eventQueue.length === 0) return;

        const batch = [...this.eventQueue];
        this.eventQueue = [];

        this.http.post(this.apiUrl, { events: batch }).subscribe({
            error: (err) => console.warn('Activity tracking batch failed:', err)
        });
    }

    trackProductView(productId: number): void {
        this.trackEvent({ productId, eventType: 'ProductView' });
    }

    trackAddToCart(productId: number): void {
        this.trackEvent({ productId, eventType: 'AddToCart' });
    }

    trackRemoveFromCart(productId: number): void {
        this.trackEvent({ productId, eventType: 'RemoveFromCart' });
    }

    trackCheckoutStarted(): void {
        this.trackEvent({ eventType: 'CheckoutStarted' });
    }

    trackPurchaseCompleted(): void {
        this.trackEvent({ eventType: 'PurchaseCompleted' });
    }

    trackSearch(query: string): void {
        this.trackEvent({ eventType: 'SearchPerformed', searchQuery: query });
    }

    private getOrCreateSessionId(): string {
        try {
            const key = 'estore_session_id';
            let sessionId = sessionStorage.getItem(key);
            if (!sessionId) {
                // simple fallback if crypto not available
                sessionId = typeof crypto !== 'undefined' && crypto.randomUUID 
                                ? crypto.randomUUID() 
                                : Math.random().toString(36).substring(2, 15);
                sessionStorage.setItem(key, sessionId);
            }
            return sessionId;
        } catch {
            return 'anonymous-session';
        }
    }

    private detectDeviceType(): string {
        try {
            const width = window.innerWidth;
            if (width < 768) return 'Mobile';
            if (width < 1024) return 'Tablet';
            return 'Desktop';
        } catch {
            return 'Unknown';
        }
    }
}
