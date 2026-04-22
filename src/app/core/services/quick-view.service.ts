import { Injectable, signal, inject } from '@angular/core';
import { Product } from '../../pages/public/catalog/models/product.model';
import { ProductService } from '../../pages/public/catalog/services/product.service';

@Injectable({
  providedIn: 'root'
})
export class QuickViewService {
  private productService = inject(ProductService);
  
  isOpen = signal(false);
  isLoading = signal(false);
  product = signal<Product | null>(null);
  activeImage = signal('');
  selectedVariant = signal<any>(null);

  open(productSlug: string) {
    this.isOpen.set(true);
    this.isLoading.set(true);
    this.product.set(null);
    this.selectedVariant.set(null);

    this.productService.getProductBySlug(productSlug).subscribe({
      next: (res: any) => {
        if (res.isSuccess && res.data) {
          this.product.set(res.data);
          this.activeImage.set(res.data.imageUrl);
          if (res.data.variants && res.data.variants.length > 0) {
            this.selectedVariant.set(res.data.variants[0]);
          }
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.close();
      }
    });
  }

  close() {
    this.isOpen.set(false);
    this.product.set(null);
  }
}
