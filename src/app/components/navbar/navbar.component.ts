import { Component, HostListener, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../pages/auth/services/auth.service';
import { CartService } from '../../pages/public/cart/services/cart.service';
import { WishlistService } from '../../pages/public/wishlist/services/wishlist.service';
import { StoreService } from '../../pages/dashboard/store/services/store.service';
import { CollectionService } from '../../pages/public/catalog/services/collection.service';
import { LanguageService } from '../../core/services/language.service';
import { ThemeService } from '../../core/services/theme.service';
import { SearchService } from '../../pages/public/catalog/services/search.service';
import { SearchResult } from '../../pages/public/catalog/models/search.model';
import { Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';


@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [CommonModule, RouterLink, RouterLinkActive, TranslateModule, FormsModule],
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {
    public authService = inject(AuthService);
    public cartService = inject(CartService);
    public wishlistService = inject(WishlistService);
    public storeService = inject(StoreService);
    public langService = inject(LanguageService);
    public themeService = inject(ThemeService);
    private collectionService = inject(CollectionService);
    private searchService = inject(SearchService);
    private router = inject(Router);

    isScrolled = false;
    isNavHidden = false;
    public lastScrollTop = 0;
    public isMobileMenuOpen = signal(false);
    public isCategoriesMenuOpen = signal(false);
    public isCollectionsMenuOpen = signal(false);
    public isCollectionsCollapseOpen = signal(false);
    public isMobileSearchOpen = signal(false);
    public activeCategory = signal<number | null>(null);
    public searchQuery = signal('');
    public searchResults = signal<SearchResult[]>([]);
    public isSearching = signal(false);
    public showSearchResults = signal(false);
    private searchSubject = new Subject<string>();

    private categoriesTimeout: any;
    private collectionsTimeout: any;

    offers = signal<any[]>([]); // Using signal for offers
    currentOfferIndex = signal(0); // For auto-sliding in collapse
    private slideTimer: any;

    ngOnInit() {
        this.cartService.loadFromLocalStorage();
        this.loadOffers();
        this.startOfferTimer();
        this.initSearch();
    }

    private initSearch() {
        this.searchSubject.pipe(
            debounceTime(300),
            distinctUntilChanged(),
            switchMap(query => {
                if (query.length < 2) {
                    this.searchResults.set([]);
                    this.isSearching.set(false);
                    return [];
                }
                this.isSearching.set(true);
                return this.searchService.search(query);
            })
        ).subscribe({
            next: (res) => {
                if (res.isSuccess && res.data) {
                    this.searchResults.set(res.data.results);
                }
                this.isSearching.set(false);
            },
            error: () => {
                this.isSearching.set(false);
            }
        });
    }

    private loadOffers() {
        this.collectionService.getCollectionsList(1, 10).subscribe({
            next: (res) => {
                const items = res?.data || res?.items || [];
                if (items.length > 0) {
                    this.offers.set(items.map((c: any) => {
                        // Sanitize strings from git conflict markers just in case
                        const sanitize = (str: string) => str ? str.replace(/<<<<<<< HEAD|=======|>>>>>>> [0-9a-f]+/g, '').trim() : '';
                        return {
                            id: c.id,
                            title: sanitize(c.name),
                            desc: sanitize(c.description) || 'Exclusive Collection',
                            image: c.imageUrl,
                            slug: c.slug,
                            discountText: c.discountPercentage ? `Up to ${c.discountPercentage}% OFF` : 'Featured Collection'
                        };
                    }));
                } else {
                    this.setDefaultOffers();
                }
            },
            error: () => this.setDefaultOffers()
        });
    }

    private setDefaultOffers() {
        this.offers.set([
            { title: 'New Arrival', desc: 'Discover our latest tech collection', discountText: 'WINTER SALE', slug: 'latest-flagships', image: 'https://picsum.photos/1000/500?random=111' },
            { title: 'Flash Deal', desc: 'Limited time offers on electronics', discountText: 'Use TECH20', slug: 'gaming-beasts', image: 'https://picsum.photos/1000/500?random=112' },
            { title: 'Pro Series', desc: 'Gear up with the best laptops', discountText: 'Save up to $200', slug: 'creator-tools', image: 'https://picsum.photos/1000/500?random=113' },
            { title: 'Smart Wearables', desc: 'Track your health in style', discountText: '15% OFF', slug: 'wearables', image: 'https://picsum.photos/1000/500?random=114' }
        ]);
    }

    toggleCollectionsCollapse() {
        this.isCollectionsCollapseOpen.set(!this.isCollectionsCollapseOpen());
        if (this.isCollectionsCollapseOpen()) {
            this.isCategoriesMenuOpen.set(false);
            this.isMobileMenuOpen.set(false);
        }
    }

    private startOfferTimer() {
        this.slideTimer = setInterval(() => {
            if (this.offers().length > 0) {
                this.currentOfferIndex.set((this.currentOfferIndex() + 1) % this.offers().length);
            }
        }, 5000);
    }

    @HostListener('window:scroll', [])
    onWindowScroll() {
        const currentScroll = window.scrollY;

        // Scrolled state
        this.isScrolled = currentScroll > 50;

        // Hide/Show logic
        // Hide/Show logic
        if (this.isMobileMenuOpen()) {
            this.isNavHidden = false;
        } else if (currentScroll > this.lastScrollTop && currentScroll > 100) {
            // Scroll Down
            this.isNavHidden = true;
        } else {
            // Scroll Up
            this.isNavHidden = false;
        }

        this.lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
    }

    toggleMobileMenu() {
        this.isMobileMenuOpen.set(!this.isMobileMenuOpen());
    }

    toggleCategoriesMenu(event?: Event) {
        if (event) {
            event.stopPropagation();
        }
        const newState = !this.isCategoriesMenuOpen();
        this.isCategoriesMenuOpen.set(newState);

        // Reset active category when menu is opened or closed
        if (newState || !newState) {
            this.activeCategory.set(null);
        }
    }

    toggleCollectionsMenu(event?: Event) {
        if (event) {
            event.stopPropagation();
        }
        const newState = !this.isCollectionsMenuOpen();
        this.isCollectionsMenuOpen.set(newState);
        
        if (newState) {
            this.isCategoriesMenuOpen.set(false);
        }
    }

    public onMouseEnterCategories() {
        if (window.innerWidth <= 1024) return;
        clearTimeout(this.categoriesTimeout);
        if (!this.isCategoriesMenuOpen()) {
            this.activeCategory.set(null);
        }
        this.isCategoriesMenuOpen.set(true);
        this.isCollectionsMenuOpen.set(false);
    }

    public onMouseLeaveCategories() {
        if (window.innerWidth <= 1024) return;
        this.categoriesTimeout = setTimeout(() => {
            this.isCategoriesMenuOpen.set(false);
            this.activeCategory.set(null);
        }, 150);
    }

    public onMouseEnterCollections() {
        if (window.innerWidth <= 1024) return;
        clearTimeout(this.collectionsTimeout);
        this.isCollectionsMenuOpen.set(true);
        this.isCategoriesMenuOpen.set(false);
    }

    public onMouseLeaveCollections() {
        if (window.innerWidth <= 1024) return;
        this.collectionsTimeout = setTimeout(() => {
            this.isCollectionsMenuOpen.set(false);
        }, 150);
    }

    public setActiveCategory(id: number | null) {
        this.activeCategory.set(id);
    }

    @HostListener('document:click', ['$event'])
    closeMenus(event: Event) {
        const target = event.target as HTMLElement;
        
        // Close Categories Menu if clicking outside
        if (!target.closest('.cat-trigger') && !target.closest('.mega-menu')) {
            this.isCategoriesMenuOpen.set(false);
        }
        
        // Close Collections Menu if clicking outside
        if (!target.closest('.col-trigger') && !target.closest('.collections-mini-menu')) {
            this.isCollectionsMenuOpen.set(false);
        }

        if (!target.closest('.search-wrap')) {
            this.showSearchResults.set(false);
        }
    }

    onSearchInput(event: Event) {
        const query = (event.target as HTMLInputElement).value;
        this.searchQuery.set(query);
        this.showSearchResults.set(true);
        this.searchSubject.next(query);
    }

    onSearch() {
        if (this.searchQuery().trim()) {
            this.router.navigate(['/catalog'], { queryParams: { search: this.searchQuery().trim() } });
            this.closeSearchResults();
        }
    }

    navigateToResult(result: any) {
        if (result.type === 'Product') {
            this.router.navigate(['/product', result.slug]);
        } else {
            this.router.navigate(['/collections', result.slug]);
        }
        this.closeSearchResults();
    }

    resolveImageUrl(url: string | null | undefined): string {
        if (!url) return 'https://picsum.photos/200';
        if (url.startsWith('http')) return url;
        return `${environment.backendUrl}${url}`;
    }

    closeSearchResults() {
        this.showSearchResults.set(false);
        this.searchQuery.set('');
        this.searchResults.set([]);
    }
}
