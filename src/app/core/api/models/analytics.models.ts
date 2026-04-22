// ─── Analytics Models ───

export interface DashboardSummary {
    todayRevenue: number;
    monthRevenue: number;
    averageOrderValue: number;
    totalOrders: number;
    totalCustomers: number;
    conversionRate: number;
    paymentFailureRate: number;
    cartAbandonmentRate: number;
}

export interface RevenueResponse {
    dailyRevenue: number;
    monthlyRevenue: number;
    timeline: RevenueOverTime[];
}

export interface RevenueOverTime {
    date: string;
    revenue: number;
}

export interface TopProductsResponse {
    topSelling: TopProduct[];
    topViewed: TopProduct[];
}

export interface TopProduct {
    productId: number;
    productName: string;
    quantity: number;
    revenue: number;
}

export interface ConversionMetrics {
    conversionRate: number;
    cartAbandonmentRate: number;
    paymentFailureRate: number;
    averageOrderValue: number;
    funnel: ConversionFunnel;
}

export interface ConversionFunnel {
    productViews: number;
    addToCarts: number;
    checkoutsStarted: number;
    purchasesCompleted: number;
}

export interface CategoryRevenue {
    categoryId: number;
    categoryName: string;
    revenue: number;
}

export interface CustomerGrowth {
    year: number;
    month: number;
    newCustomers: number;
    totalCustomers: number;
}

export interface RecommendedProduct {
    productId: number;
    productName: string;
    minPrice: number;
    maxPrice: number;
    imageUrl: string | null;
    score: number;
}

// ─── Event Tracking Models ───

export interface TrackActivityRequest {
    productId?: number;
    eventType: UserActivityEventType;
    sessionId?: string;
    deviceType?: string;
    source?: string;
    searchQuery?: string;
}

export type UserActivityEventType =
    | 'ProductView'
    | 'AddToCart'
    | 'RemoveFromCart'
    | 'CheckoutStarted'
    | 'PurchaseCompleted'
    | 'SearchPerformed';

// ─── ML Prediction Models ───

export interface PurchasePrediction {
    userId: number;
    purchaseProbability: number;
    topFactors: string[];
}

export interface PaymentFailurePrediction {
    failureProbability: number;
    riskLevel: string;
}

export interface SalesForecast {
    date: string;
    predictedRevenue: number;
    lowerBound: number;
    upperBound: number;
}

export interface SentimentDistribution {
    label: string;
    count: number;
    percentage: number;
}

export interface UserSegment {
    segment: string;
    count: number;
    percentage: number;
    averageSpent: number;
}

export interface EtlSyncLog {
    jobName: string;
    startTime: string;
    endTime?: string;
    status: string;
    errorMessage?: string;
    rowsAffected: number;
}

export interface CategoryPerformance {
    categoryId: number;
    categoryName: string;
    currentRevenue: number;
    previousRevenue: number;
    growthPercentage: number;
    itemsSold: number;
    uniqueCustomers: number;
    trend: RevenueOverTime[];
}

export interface ComprehensiveAnalytics {
    summary: DashboardSummary;
    revenueTimeline: RevenueOverTime[];
    topProducts: TopProduct[];
    funnel: ConversionFunnel;
    detailedCategoryPerformance: CategoryPerformance[];
    forecast: SalesForecast[];
    sentiment?: SentimentDistribution[];
    segments?: UserSegment[];
    syncLogs?: EtlSyncLog[];
}
