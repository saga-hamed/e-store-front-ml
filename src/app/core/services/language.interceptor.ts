import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

export const languageInterceptor: HttpInterceptorFn = (req, next) => {
    // Get language from localStorage directly to break Circular Dependency:
    // HttpClient -> Interceptor -> LanguageService -> TranslateService -> HttpClient
    let lang = 'ar';
    if (typeof window !== 'undefined' && window.localStorage) {
        lang = localStorage.getItem('lang') || 'ar';
    }
    
    const clonedReq = req.clone({
        setHeaders: {
            'Accept-Language': lang
        }
    });

    return next(clonedReq);
};
