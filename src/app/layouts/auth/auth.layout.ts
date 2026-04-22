import { Component, inject } from '@angular/core';
import { trigger, transition, style, animate, query, group } from '@angular/animations';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../../core/services/language.service';
import { ScrollToTopComponent } from '../../components/scroll-to-top/scroll-to-top.component';

@Component({
    selector: 'app-auth-layout',
    standalone: true,
    imports: [CommonModule, RouterOutlet, RouterLink, TranslateModule, ScrollToTopComponent],
    templateUrl: './auth.layout.html',
    styleUrls: ['./auth.layout.scss'],
    animations: [
        trigger('routeAnimation', [
            transition('* <=> *', [
                style({ position: 'relative' }),
                query(':enter, :leave', [
                    style({
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        opacity: 0,
                        transform: 'scale(0.95) translateY(10px)'
                    })
                ], { optional: true }),
                group([
                    query(':leave', [
                        animate('0.3s ease-out', style({ opacity: 0, transform: 'scale(0.95) translateY(-10px)' }))
                    ], { optional: true }),
                    query(':enter', [
                        animate('0.5s 0.2s cubic-bezier(0.16, 1, 0.3, 1)', style({ opacity: 1, transform: 'scale(1) translateY(0)' }))
                    ], { optional: true })
                ])
            ])
        ])
    ]
})
export class AuthLayout {
    langService = inject(LanguageService);
    private router = inject(Router);
    currentRoute = '';

    constructor() {
        this.updateRoute();
        this.router.events.pipe(
            filter(event => event instanceof NavigationEnd)
        ).subscribe(() => this.updateRoute());
    }

    private updateRoute() {
        this.currentRoute = this.router.url;
    }

    get isLogin() { return this.currentRoute.includes('login'); }
    get isRegister() { return this.currentRoute.includes('register'); }
    get isForgot() { return this.currentRoute.includes('forgot-password'); }
    
    // For Animation
    prepareRoute(outlet: RouterOutlet) {
        return outlet && outlet.activatedRouteData && outlet.activatedRouteData['animation'];
    }
}

