import {
    Component, OnInit, OnDestroy, inject, ViewChild, ElementRef,
    ChangeDetectorRef, ChangeDetectionStrategy, signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { HomeService } from './services/home.service';
import { ProductCardComponent } from '../../../components/product-card/product-card.component';
import { LoaderComponent } from '../../../components/loader/loader.component';
import { UrlPipe } from '../../../components/pipes/url.pipe';
import { SeoService } from '../../../core/seo/services/seo.service';
import { ToastService } from '../../../components/toast/services/toast.service';

declare var AOS: any;

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule, RouterLink, TranslateModule, ProductCardComponent, LoaderComponent, UrlPipe],
    templateUrl: './home.html',
    styleUrls: ['./home.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeComponent implements OnInit, OnDestroy {
    protected cdr = inject(ChangeDetectorRef);
    private homeService = inject(HomeService);
    private seoService = inject(SeoService);
    private toastService = inject(ToastService);
    private translateService = inject(TranslateService);
    private router = inject(Router);

    // ── State signals ──────────────────────────────────────────────────────────
    isLoading = signal(true);

    /** Carousel hero banners (mapped from homeBanners) */
    carouselOffers = signal<any[]>([]);
    currentSlide = signal(0);

    /** Featured collections (mapped from shopByItems) */
    featuredCollections = signal<any[]>([]);

    /** Category showcase */
    categories = signal<any[]>([]);

    /** Signature promo offers (mapped from exclusiveOffers) */
    offers = signal<any[]>([]);

    /** Featured products (flattened from categories) */
    featuredProducts = signal<any[]>([]);

    // ── Flash toast ────────────────────────────────────────────────────────────
    showFlashToast = signal(false);
    flashToastVisible = signal(false);
    flashOffer = signal<any>(null);
    flashProgress = signal(100);

    private slideTimer: any;
    private flashTimer: any;
    private progressTimer: any;
    private flashPaused = false;

    // ──────────────────────────────────────────────────────────────────────────
    ngOnInit(): void {
        this.translateService.get('HOME.HERO_TITLE').subscribe(translatedTitle => {
            this.seoService.setSeoData({
                title: translatedTitle,
                description: this.translateService.instant('HOME.HERO_SUBTITLE'),
            });
        });

        this.homeService.getHomeData().subscribe({
            next: (res) => {
                if (res.isSuccess && res.data) {
                    const data = res.data;

                    // Map banners → carousel offers
                    this.carouselOffers.set(
                        (data.homeBanners || [])
                            .filter((b: any) => b.isActive)
                            .sort((a: any, b: any) => a.displayOrder - b.displayOrder)
                            .map((b: any, index: number) => ({
                                // Use a tech image if the title suggests it, otherwise use index-based tech images
                                image: this.getTechImageForBanner(b.title, b.imageUrl, index),
                                title: b.title,
                                desc: b.subtitle,
                                label: null,
                                link: b.linkUrl || '/catalog'
                            }))
                    );

                    // Map shopByItems → featured collections
                    this.featuredCollections.set(
                        (data.shopByItems || [])
                            .filter((s: any) => s.isActive)
                            .sort((a: any, b: any) => a.displayOrder - b.displayOrder)
                            .map((s: any) => ({
                                name: s.title,
                                slug: s.linkUrl || s.title?.toLowerCase().replace(/\s+/g, '-'),
                                imageUrl: s.imageUrl
                            }))
                    );

                    // Map categories
                    this.categories.set(data.categories || []);

                    // Featured products
                    this.featuredProducts.set(
                        (data.categories || []).flatMap((c: any) => c.products || []).slice(0, 12)
                    );

                    // Exclusive offers
                    this.offers.set(data.exclusiveOffers || []);

                    if (this.carouselOffers().length === 0) {
                        this.carouselOffers.set([{
                            image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=1200',
                            title: 'Next-Gen Computing',
                            desc: 'Experience power and performance with our latest elite laptops.',
                            label: 'LATEST ARRIVALS',
                            link: '/catalog'
                        }]);
                    }

                    if (this.carouselOffers().length > 0) {
                        this.startSlideTimer();
                    }

                    // Refresh AOS after DOM update
                    setTimeout(() => {
                        if (typeof AOS !== 'undefined') {
                            AOS.refresh();
                        }
                    }, 800);
                }
                this.isLoading.set(false);
                this.cdr.markForCheck();
            },
            error: (err) => {
                this.isLoading.set(false);
                this.cdr.markForCheck();
            }
        });
    }

    ngOnDestroy(): void {
        this.stopSlideTimer();
        if (this.flashTimer) clearTimeout(this.flashTimer);
        if (this.progressTimer) clearInterval(this.progressTimer);
    }

    // ── Carousel Logic ────────────────────────────────────────────────────────
    private startSlideTimer(): void {
        this.stopSlideTimer();
        this.slideTimer = setInterval(() => {
            this.nextSlide();
        }, 6000);
    }

    private stopSlideTimer(): void {
        if (this.slideTimer) clearInterval(this.slideTimer);
    }

    nextSlide(): void {
        const next = (this.currentSlide() + 1) % this.carouselOffers().length;
        this.currentSlide.set(next);
        this.cdr.markForCheck();
    }

    setSlide(i: number): void {
        this.currentSlide.set(i);
        this.startSlideTimer();
        this.cdr.markForCheck();
    }

    // ── Flash Toast Logic ─────────────────────────────────────────────────────
    private triggerFlashToast(): void {
        if (!this.flashOffer()) return;
        this.showFlashToast.set(true);
        this.flashToastVisible.set(true);
        this.startFlashProgress();
        this.cdr.markForCheck();

        this.flashTimer = setTimeout(() => {
            this.closeFlashToast();
        }, 8000);
    }

    closeFlashToast(): void {
        this.flashToastVisible.set(false);
        setTimeout(() => this.showFlashToast.set(false), 500);
        if (this.progressTimer) clearInterval(this.progressTimer);
        this.cdr.markForCheck();
    }

    private startFlashProgress(): void {
        this.flashProgress.set(100);
        if (this.progressTimer) clearInterval(this.progressTimer);
        
        this.progressTimer = setInterval(() => {
            if (!this.flashPaused) {
                this.flashProgress.update(p => Math.max(0, p - 1.25));
                if (this.flashProgress() <= 0) clearInterval(this.progressTimer);
                this.cdr.markForCheck();
            }
        }, 100);
    }

    // ── Utilities ──────────────────────────────────────────────────────────────
    getTechImageForBanner(title: string, apiImage: string, index: number): string {
        const t = (title || '').toLowerCase();
        // If the API image is already a valid tech image, keep it (optional check)
        // For now, let's prioritize professional high-res tech images
        if (t.includes('ai') || t.includes('phone') || t.includes('smart')) 
            return 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=1200'; 
        if (t.includes('laptop') || t.includes('pc') || t.includes('computing')) 
            return 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=1200'; 
        if (t.includes('gaming') || t.includes('console')) 
            return 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?q=80&w=1200'; 

        // Fallback sequence of high-quality tech
        const fallbacks = [
            'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=1200', 
            'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=1200', 
            'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=1200', 
        ];
        return fallbacks[index % fallbacks.length];
    }

    getCategoryImage(name: string, apiImage: string): string {
        if (apiImage && apiImage.startsWith('http')) return apiImage;
        const n = (name || '').toLowerCase();
        if (n.includes('laptop')) return 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400';
        if (n.includes('phone')) return 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=400';
        if (n.includes('watch')) return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400';
        return 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=400';
    }
}
