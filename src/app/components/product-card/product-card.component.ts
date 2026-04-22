import { Component, Input, Output, EventEmitter, inject, ViewChild, ElementRef, OnDestroy, AfterViewInit, ChangeDetectorRef, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Product } from '../../pages/public/catalog/models/product.model';
import { CartService } from '../../pages/public/cart/services/cart.service';
import { WishlistService } from '../../pages/public/wishlist/services/wishlist.service';
import { ToastService } from '../toast/services/toast.service';
import { ProductService } from '../../pages/public/catalog/services/product.service';
import { AuthService } from '../../pages/auth/services/auth.service';
import { UrlPipe } from '../pipes/url.pipe';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { QuickViewService } from '../../core/services/quick-view.service';

@Component({
    selector: 'app-product-card',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule, UrlPipe, DecimalPipe, TranslateModule],
    templateUrl: './product-card.component.html',
    styleUrls: ['./product-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductCardComponent implements OnDestroy, AfterViewInit {
    private cartService = inject(CartService);
    public wishlistService = inject(WishlistService);
    private productService = inject(ProductService);
    private toastService = inject(ToastService);
    private cdr = inject(ChangeDetectorRef);
    private authService = inject(AuthService);
    private router = inject(Router);
    private translateService = inject(TranslateService);
    private qvService = inject(QuickViewService);

    @Input() product!: Product;
    @Input() categoryName: string = '';
    @Input() useInternalQuickView: boolean = true;
    @Output() quickView = new EventEmitter<Event>();

    @ViewChild('quickViewOverlay') quickViewOverlay!: ElementRef<HTMLDivElement>;

    // Signals for state
    isAddingToCart = signal(false);
    cartAdded = signal(false);

    addToCart(event: Event) {
        event.stopPropagation();
        this.isAddingToCart.set(true);

        setTimeout(() => {
            this.cartService.addToCart({
                id: this.product.id,
                name: this.product.name,
                price: this.product.minPrice,
                image: this.displayImage
            });
            this.isAddingToCart.set(false);
            this.cartAdded.set(true);
            this.toastService.success(`✓ "${this.product.name}" ${this.translateService.instant('PRODUCT_CARD.ADDED_TO_CART')}`);

            setTimeout(() => {
                this.cartAdded.set(false);
                this.cdr.markForCheck();
            }, 2000);
            this.cdr.markForCheck();
        }, 400);
    }

    toggleWishlist(event: Event) {
        event.stopPropagation();
        
        this.wishlistService.toggleWishlist({
            id: this.product.id,
            name: this.product.name,
            price: this.product.minPrice,
            image: this.displayImage,
            slug: this.product.slug,
            categoryName: this.categoryName || this.product.categoryName || 'Saved Item',
            averageRating: this.product.averageRating || 0
        });
    }

    openQuickView(event: Event) {
        event.stopPropagation();
        event.preventDefault();

        if (!this.useInternalQuickView) {
            this.quickView.emit(event);
            return;
        }

        this.qvService.open(this.product.slug);
    }

    closeQuickView() {
        this.qvService.close();
    }

    ngOnDestroy() {}
    ngAfterViewInit() {}



    get originalPrice(): number | null {
        if (this.product.discountPercentage && this.product.discountPercentage > 0) {
            return this.product.minPrice / (1 - this.product.discountPercentage / 100);
        }
        if (this.product.maxPrice > this.product.minPrice) {
            return this.product.maxPrice;
        }
        return null;
    }

    get displayImage(): string {
        return this.getProdImage(this.product);
    }

    private getProdImage(prod: Product | null): string {
        if (!prod) return '';
        if (prod.imageUrl) return prod.imageUrl;
        if (prod.images && prod.images.length > 0) return prod.images[0].imageUrl;
        if (prod.imagesList && prod.imagesList.length > 0) return prod.imagesList[0];
        if ((prod as any).image) return (prod as any).image;
        return '';
    }
}
