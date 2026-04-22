import { Component, OnInit, inject, ElementRef, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../catalog/services/product.service';
import { CartService } from '../cart/services/cart.service';
import { WishlistService } from '../wishlist/services/wishlist.service';
import { PromotionService } from '../../dashboard/promotions/promotion.service';
import { ToastService } from '../../../components/toast/services/toast.service';
import { UrlPipe } from '../../../components/pipes/url.pipe';
import { AuthService } from '../../auth/services/auth.service';
import { environment } from '../../../../environments/environment';
import { SeoService } from '../../../core/seo/services/seo.service';
import { ActivityTrackingService } from '../../../core/services/analytics.service';
import * as AOS from 'aos';

@Component({
    selector: 'app-product-details',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule, UrlPipe, TranslateModule],
    templateUrl: './product-details.component.html',
    styleUrls: ['./product-details.component.scss']
})
export class ProductDetailsComponent implements OnInit, OnDestroy {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private productService = inject(ProductService);
    private cartService = inject(CartService);
    public wishlistService = inject(WishlistService);
    private promotionService = inject(PromotionService);
    private toastService = inject(ToastService);
    private seoService = inject(SeoService);
    private authService = inject(AuthService);
    private trackingService = inject(ActivityTrackingService);
    private translateService = inject(TranslateService);
    private el = inject(ElementRef);
    @ViewChild('reviewsSection') reviewsSection!: ElementRef;

    product: any = null;
    activeImage = '';
    quantity: number = 1;
    activeTab: string = 'details';
    selectedVariant: any = null;

    // Promo Code
    promoCode: string = '';
    isApplyingPromo: boolean = false;
    appliedDiscount: any = null;


    // Data arrays
    reviews: any[] = [];
    relatedProducts: any[] = [];
    coPurchaseRecommendations: any[] = [];
    starCounts: { [key: number]: number } = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    starPercentages: { [key: number]: number } = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

    // Review form
    newReview = { rating: 5, title: '', comment: '' };
    isSubmittingReview = false;

    // Zoom feature
    isZoomOpen = false;
    zoomLevel = 1;
    zoomTranslateX = 0;
    zoomTranslateY = 0;
    private isDragging = false;
    private dragStartX = 0;
    private dragStartY = 0;
    private dragOffsetX = 0;
    private dragOffsetY = 0;

    // Action feedback state
    isAddingToCart = false;
    cartAdded = false;

    // Delivery & Urgency
    deliveryDateString = '';
    countdownTimer = '';
    private timerInterval: any;

    ngOnInit() {
        AOS.init({
            duration: 800,
            once: true,
            offset: 50
        });
        this.route.params.subscribe((params: any) => {
            const slug = params['slug'];
            const nav = this.router.getCurrentNavigation() as any;
            if (nav?.extras.state?.['product']) {
                this.product = nav.extras.state?.['product'];
                this.afterProductLoaded();
            } else if (slug) {
                this.loadProduct(slug);
            }
        });
    }

    ngOnDestroy() {
        if (this.timerInterval) clearInterval(this.timerInterval);
    }

    loadProduct(slug: string) {
        this.productService.getProductBySlug(slug).subscribe({
            next: (res: any) => {
                if (res.isSuccess && res.data) {
                    this.product = res.data;
                    this.afterProductLoaded();
                }
            }
        });
    }

    private afterProductLoaded() {
        if (this.product) {
            const pageTitle = this.product.seotitle || this.product.name;
            const pageDesc = this.product.metadescription || this.product.summary || this.translateService.instant('PRODUCT.SEO.BUY_AT', { value: this.product.name });
            const keywords = this.product.categoryName ? `${this.product.name}, ${this.product.categoryName}, ${this.translateService.instant('CATALOG.SEO_KEYWORDS')}` : this.translateService.instant('CATALOG.SEO_KEYWORDS');

            this.seoService.setSeoData({
                title: pageTitle,
                description: pageDesc,
                keywords: keywords,
                image: this.product.imageUrl ? this.getImageUrl(this.product.imageUrl) : undefined,
                type: 'product'
            });

            // Track product view
            try {
                this.trackingService.trackProductView(this.product.id);
            } catch { }
        }

        if (this.product.images && this.product.images.length > 0) {
            this.product.imagesList = this.product.images.map((img: any) => img.imageUrl);
            this.activeImage = this.product.imagesList[0];
        } else {
            this.product.imagesList = [this.product.imageUrl || 'assets/images/image1.png'];
            this.activeImage = this.product.imagesList[0];
        }

        this.product.rating = this.product.averageRating || 0;
        this.product.reviewsCount = this.product.reviewCount || 0;
        this.product.stockLevel = this.product.variants
            ? this.product.variants.reduce((sum: number, v: any) => sum + (v.stockQuantity || 0), 0)
            : 0;

        if (this.product.variants && this.product.variants.length > 0) {
            this.selectedVariant = this.product.variants[0];
            this.updatePriceFromVariant();
            this.product.variants.forEach((v: any) => {
                if (v.imageUrl && !this.product.imagesList.includes(v.imageUrl)) {
                    this.product.imagesList.push(v.imageUrl);
                }
            });
        } else {
            this.product.price = this.product.minPrice || 0;
            this.product.oldPrice = this.product.maxPrice > this.product.minPrice ? this.product.maxPrice : null;
        }

        this.loadReviews();
        this.loadRelatedProducts();
        this.loadCoPurchaseRecommendations();

        this.updateDeliveryDate();

        this.translateService.onLangChange.subscribe(() => {
            this.updateDeliveryDate();
        });

        this.startCountdown();
        setTimeout(() => AOS.refresh(), 500);
    }

    private updateDeliveryDate() {
        const today = new Date();
        const deliveryMs = today.getTime() + (3 * 24 * 60 * 60 * 1000); // 3 days
        const deliveryDate = new Date(deliveryMs);
        const locale = this.translateService.currentLang === 'ar' ? 'ar-EG' : 'en-US';
        this.deliveryDateString = deliveryDate.toLocaleDateString(locale, {
            weekday: 'long',
            month: 'short',
            day: 'numeric'
        });
    }

    startCountdown() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.updateCountdown();
        this.timerInterval = setInterval(() => {
            this.updateCountdown();
        }, 60000); // update every minute
    }

    updateCountdown() {
        const now = new Date();
        const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
        const diffMs = endOfDay.getTime() - now.getTime();

        const hrs = Math.floor(diffMs / (1000 * 60 * 60));
        const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        this.countdownTimer = `${hrs} ${this.translateService.instant('COMMON.HRS')} ${mins} ${this.translateService.instant('COMMON.MINS')}`;
    }

    selectVariant(variant: any) {
        this.selectedVariant = variant;
        if (variant.imageUrl) {
            this.activeImage = variant.imageUrl;
        }
        this.updatePriceFromVariant();
        this.toastService.info(this.translateService.instant('PRODUCT.SWITCHED_TO_VARIANT', { value: variant.name }));
    }

    private updatePriceFromVariant() {
        if (this.selectedVariant) {
            this.product.price = this.selectedVariant.salePrice || this.selectedVariant.price;
            this.product.oldPrice = this.selectedVariant.salePrice ? this.selectedVariant.price : null;
        }
    }

    loadReviews() {
        if (!this.product?.id) return;
        this.productService.getProductReviews(this.product.id).subscribe({
            next: (res: any) => {
                if (res.isSuccess) {
                    this.reviews = res.data || [];
                    this.calculateStarRatings();
                    setTimeout(() => AOS.refresh(), 200);
                }
            }
        });
    }

    calculateStarRatings() {
        this.starCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        this.reviews.forEach(r => {
            const rounded = Math.round(r.rating);
            if (rounded >= 1 && rounded <= 5) this.starCounts[rounded]++;
        });
        for (let i = 1; i <= 5; i++) {
            this.starPercentages[i] = this.reviews.length
                ? Math.round((this.starCounts[i] / this.reviews.length) * 100)
                : 0;
        }
    }

    loadRelatedProducts() {
        if (!this.product?.categoryName) return;
        this.productService.getProducts(this.product.categoryName).subscribe({
            next: (res: any) => {
                if (res.isSuccess && res.data) {
                    this.relatedProducts = res.data.filter((p: any) => p.id !== this.product.id).slice(0, 4);
                }
            }
        });
    }

    loadCoPurchaseRecommendations() {
        if (!this.product?.id) return;
        this.productService.getCoPurchaseRecommendations(this.product.id).subscribe({
            next: (res: any) => {
                if (res.isSuccess && res.data) {
                    this.coPurchaseRecommendations = res.data.map((r: any) => {
                        return {
                            id: r.productId,
                            name: r.productName,
                            slug: r.slug,
                            minPrice: r.minPrice,
                            imageUrl: r.imageUrl || (r.images && r.images.length > 0 ? r.images[0].imageUrl : ''),
                            averageRating: r.averageRating || 0,
                            reviewCount: r.reviewCount || 0
                        };
                    });
                    setTimeout(() => AOS.refresh(), 300);
                }
            }
        });
    }

    setActiveImage(img: string) {
        this.activeImage = img;
    }

    changeQuantity(delta: number) {
        const newQty = this.quantity + delta;
        const maxStock = this.selectedVariant ? this.selectedVariant.stockQuantity : (this.product.stockLevel || 99);

        if (newQty >= 1 && newQty <= maxStock) {
            this.quantity = newQty;
        } else if (newQty > maxStock) {
            this.toastService.info(this.translateService.instant('PRODUCT.ONLY_X_UNITS', { value: maxStock }));
        }
    }

    scrollToReviews() {
        if (this.reviewsSection) {
            this.reviewsSection.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    setTab(tab: string) {
        this.activeTab = tab;
    }

    addToCart() {
        if (!this.authService.isAuthenticated()) {
            this.toastService.info(this.translateService.instant('AUTH.LOGIN_TO_SHOP'), this.translateService.instant('COMMON.WELCOME_BACK'));
            this.router.navigate(['/auth/login']);
            return;
        }

        if (this.product.stockLevel === 0) return;
        this.isAddingToCart = true;

        const finalPrice = this.appliedDiscount ? this.appliedDiscount.finalAmount : this.product.price;

        this.cartService.addToCart({
            id: this.product.id,
            name: this.product.name + (this.selectedVariant ? ` - ${this.selectedVariant.name}` : ''),
            price: finalPrice,
            image: this.activeImage,
            variantId: this.selectedVariant?.id
        } as any, this.quantity);

        this.toastService.success(this.translateService.instant('PRODUCT.ADDED_SUCCESS', { value: this.product.name }));

        setTimeout(() => {
            this.isAddingToCart = false;
            this.cartAdded = true;
            setTimeout(() => this.cartAdded = false, 2000);
        }, 600);
    }

    toggleWishlist() {
        if (!this.authService.isAuthenticated()) {
            this.toastService.info(this.translateService.instant('AUTH.JOIN_WISHLIST'), this.translateService.instant('COMMON.JOIN_CLUB'));
            this.router.navigate(['/auth/login']);
            return;
        }

        const inWishlist = this.wishlistService.isInWishlist(this.product.id);
        this.wishlistService.toggleWishlist({
            id: this.product.id,
            name: this.product.name,
            price: this.product.minPrice || this.product.price,
            image: this.activeImage
        });
        if (inWishlist) {
            this.toastService.info(this.translateService.instant('PRODUCT.REMOVED_FROM_WISHLIST', { value: this.product.name }));
        } else {
            this.toastService.success(this.translateService.instant('PRODUCT.SAVED_TO_WISHLIST', { value: this.product.name }));
        }
    }

    shareProduct() {
        if (typeof window !== 'undefined' && navigator.share) {
            navigator.share({
                title: this.product.name,
                text: this.product.summary || this.product.description,
                url: window.location.href
            }).then(() => {
                this.toastService.success(this.translateService.instant('PRODUCT.SHARED_SUCCESS'));
            }).catch(() => { });
        } else if (typeof window !== 'undefined') {
            navigator.clipboard?.writeText(window.location.href).then(() => {
                this.toastService.success(this.translateService.instant('PRODUCT.LINK_COPIED'));
            }).catch(() => {
                this.toastService.info(this.translateService.instant('PRODUCT.COPY_MANUAL'));
            });
        }
    }

    applyPromoCode() {
        if (!this.promoCode || this.promoCode.trim() === '') {
            this.appliedDiscount = null;
            return;
        }

        this.isApplyingPromo = true;
        this.promotionService.applyPromotion({ promoCode: this.promoCode }).subscribe({
            next: (res) => {
                if (res.isSuccess && res.data.isValid) {
                    this.appliedDiscount = res.data;
                    this.toastService.success(this.translateService.instant('PRODUCT.PROMO_SUCCESS'));
                } else {
                    this.appliedDiscount = null;
                    this.toastService.error(res.data?.errorMessage || this.translateService.instant('PRODUCT.INVALID_PROMO'));
                }
                this.isApplyingPromo = false;
            },
            error: (err) => {
                this.isApplyingPromo = false;
                this.appliedDiscount = null;
                this.toastService.error(err.error?.message || this.translateService.instant('PRODUCT.FAILED_PROMO'));
            }
        });
    }

    submitReview() {
        if (!this.newReview.title || !this.newReview.comment) {
            this.toastService.error(this.translateService.instant('PRODUCT.FILL_REVIEW_FIELDS'));
            return;
        }

        this.isSubmittingReview = true;
        const reviewData = {
            productId: this.product.id,
            title: this.newReview.title,
            comment: this.newReview.comment,
            rating: this.newReview.rating
        };

        this.productService.createProductReview(reviewData).subscribe({
            next: (res: any) => {
                if (res.isSuccess) {
                    this.toastService.success(this.translateService.instant('PRODUCT.REVIEW_THANK_YOU'));
                    this.newReview = { rating: 5, title: '', comment: '' };
                    this.loadReviews();
                } else {
                    this.toastService.error(res.error?.message || 'Failed to submit review.');
                }
                this.isSubmittingReview = false;
            },
            error: (err: any) => {
                this.isSubmittingReview = false;
                if (err.error?.error?.message) {
                    this.toastService.error(err.error.error.message);
                } else if (err.status === 401) {
                    this.toastService.error(this.translateService.instant('PRODUCT.MUST_BE_LOGGED_IN'));
                } else {
                    this.toastService.error(this.translateService.instant('PRODUCT.REVIEW_ERROR'));
                }
            }
        });
    }

    // ── Zoom Feature ──────────────────────────────────────────────
    openZoom() {
        this.isZoomOpen = true;
        this.zoomLevel = 1;
        this.zoomTranslateX = 0;
        this.zoomTranslateY = 0;
        document.body.style.overflow = 'hidden';
    }

    closeZoom() {
        this.isZoomOpen = false;
        document.body.style.overflow = '';
    }

    zoomIn() {
        this.zoomLevel = Math.min(this.zoomLevel + 0.4, 4);
    }

    zoomOut() {
        this.zoomLevel = Math.max(this.zoomLevel - 0.4, 1);
        if (this.zoomLevel === 1) {
            this.zoomTranslateX = 0;
            this.zoomTranslateY = 0;
        }
    }

    onZoomMouseMove(event: MouseEvent) {
        if (this.isDragging && this.zoomLevel > 1) {
            const dx = event.clientX - this.dragStartX;
            const dy = event.clientY - this.dragStartY;
            this.zoomTranslateX = this.dragOffsetX + dx;
            this.zoomTranslateY = this.dragOffsetY + dy;
        }
    }

    onZoomMouseDown(event: MouseEvent) {
        if (this.zoomLevel > 1) {
            this.isDragging = true;
            this.dragStartX = event.clientX;
            this.dragStartY = event.clientY;
            this.dragOffsetX = this.zoomTranslateX;
            this.dragOffsetY = this.zoomTranslateY;
        }
    }

    onZoomMouseUp() {
        this.isDragging = false;
    }

    onZoomWheel(event: WheelEvent) {
        event.preventDefault();
        if (event.deltaY < 0) {
            this.zoomIn();
        } else {
            this.zoomOut();
        }
    }

    getImageUrl(path: string): string {
        if (!path) return 'assets/images/placeholder.png';
        if (path.startsWith('http')) return path;
        return `${environment.backendUrl}/${path}`;
    }

    get discountPercent(): number {
        if (this.product?.oldPrice && this.product?.price) {
            return Math.round((1 - this.product.price / this.product.oldPrice) * 100);
        }
        return 0;
    }
}
