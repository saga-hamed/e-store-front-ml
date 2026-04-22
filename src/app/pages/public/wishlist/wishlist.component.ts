import { Component, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RouterLink, Router } from '@angular/router';
import { WishlistService } from './services/wishlist.service';
import { CartService } from '../cart/services/cart.service';
import { UrlPipe } from '../../../components/pipes/url.pipe';
import { ToastService } from '../../../components/toast/services/toast.service';
import { SeoService } from '../../../core/seo/services/seo.service';
import { ProductCardComponent } from '../../../components/product-card/product-card.component';
import { Product } from '../catalog/models/product.model';

@Component({
    selector: 'app-wishlist',
    standalone: true,
    imports: [CommonModule, RouterLink, ProductCardComponent, TranslateModule],
    templateUrl: './wishlist.component.html',
    styleUrls: ['./wishlist.component.scss']
})
export class WishlistComponent implements OnInit {
    wishlistService = inject(WishlistService);
    cartService = inject(CartService);
    toastService = inject(ToastService);
    seoService = inject(SeoService);
    router = inject(Router);
    translateService = inject(TranslateService);

    // Computed signal to map WishlistItems to Product format for ProductCardComponent
    mappedProducts = computed(() => {
        return this.wishlistService.items().map(item => {
            return {
                id: item.id,
                name: item.name,
                slug: (item as any).slug || item.id.toString(),
                minPrice: item.price,
                maxPrice: item.price,
                categoryName: (item as any).categoryName || 'Saved Item',
                imageUrl: item.image || (item as any).imageUrl || '',
                averageRating: (item as any).averageRating || 0,
                // defaults to satisfy interface
                description: '',
                isActive: true,
                isFeatured: false,
                totalStock: 10,
                reviewCount: 0,
                viewCount: 0,
                totalSold: 0
            } as Product;
        });
    });

    ngOnInit() {
        this.seoService.setSeoData({
            title: this.translateService.instant('WISHLIST.TITLE'),
            description: this.translateService.instant('WISHLIST.SUBTITLE'),
            keywords: 'wishlist, favorite products, save for later, e-store'
        });
        this.wishlistService.loadFromLocalStorage();
    }
}
