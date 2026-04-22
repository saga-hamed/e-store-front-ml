import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CategoryService } from '../catalog/services/category.service';
import { TranslateModule } from '@ngx-translate/core';
import { UrlPipe } from '../../../components/pipes/url.pipe';
import { map, Observable } from 'rxjs';

@Component({
    selector: 'app-categories',
    standalone: true,
    imports: [CommonModule, RouterLink, TranslateModule, UrlPipe],
    templateUrl: './categories.component.html',
    styleUrls: ['./categories.component.scss']
})
export class CategoriesComponent {
    public categoryService = inject(CategoryService);

    public categories$: Observable<any[]> = this.categoryService.getCategoriesTree().pipe(
        map((res: any) => {
            const data = res.data || [];
            return data.map((cat: any) => ({
                ...cat,
                imageUrl: cat.imageUrl || `https://picsum.photos/600/400?random=${cat.id}`,
                description: cat.description || ''
            }));
        })
    );
}
