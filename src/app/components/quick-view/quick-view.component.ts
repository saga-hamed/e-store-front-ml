import { Component, inject } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { QuickViewService } from '../../core/services/quick-view.service';
import { CartService } from '../../pages/public/cart/services/cart.service';
import { TranslateModule } from '@ngx-translate/core';
import { UrlPipe } from '../pipes/url.pipe';

@Component({
  selector: 'app-quick-view',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, TranslateModule, UrlPipe, DecimalPipe],
  templateUrl: './quick-view.component.html',
  styleUrl: './quick-view.component.scss'
})
export class QuickViewComponent {
  public qvService = inject(QuickViewService);
  private cartService = inject(CartService);
  
  quantity = 1;

  close() {
    this.qvService.close();
    this.quantity = 1;
  }

  addToCart() {
    const product = this.qvService.product();
    if (!product) return;

    const variant = this.qvService.selectedVariant();
    this.cartService.addToCart({
      id: product.id,
      name: product.name,
      price: variant ? (variant.salePrice || variant.price) : product.minPrice,
      image: variant?.imageUrl || product.imageUrl || (product.images && product.images[0]?.imageUrl) || '',
      variantId: variant?.id
    } as any, this.quantity);

    this.close();
  }
}
