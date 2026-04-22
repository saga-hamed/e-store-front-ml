import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject, Injector } from '@angular/core';
import { AuthService } from '../../pages/auth/services/auth.service';
import { BehaviorSubject, catchError, filter, switchMap, take, throwError } from 'rxjs';
import { ApiResponse } from '../api/models/api-response.model';
import { AuthResponse } from '../../pages/auth/models/auth.models';

let isRefreshing = false;
const refreshTokenSubject: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const injector = inject(Injector);
    let authReq = req;
    
    // 1. Get token directly from localStorage to break Circular Dependency
    let token = null;
    try {
        if (typeof window !== 'undefined') {
            const storedUser = localStorage.getItem('currentUser');
            if (storedUser) {
                const user = JSON.parse(storedUser);
                token = user.accessToken;
            }
        }
    } catch (e) {}

    // 2. Only add token if it exists and is NOT expired (checked passively)
    if (token) {
        if (!isTokenExpired(token)) {
            authReq = addToken(req, token);
        } else {
            // Token expired. Don't add it. Let the request fail with 401 
            // and handle it in the catchError block. 
            // This prevents the bootstrap loop by not calling AuthService proactive logic.
        }
    }

    return next(authReq).pipe(
        catchError(error => {
            if (error instanceof HttpErrorResponse && error.status === 401) {
                // Now it's safe to get AuthService because the app has bootstrapped
                const authService = injector.get(AuthService);
                return handle401Error(authReq, next, authService);
            }
            return throwError(() => error);
        })
    );
};

function isTokenExpired(token: string): boolean {
    if (!token) return true;
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const payload = JSON.parse(atob(base64));
        if (!payload.exp) return false;
        return (Date.now() >= payload.exp * 1000);
    } catch (e) {
        return true;
    }
}

function addToken(request: HttpRequest<any>, token: string) {
    return request.clone({
        setHeaders: {
            Authorization: `Bearer ${token}`
        }
    });
}

function handle401Error(request: HttpRequest<any>, next: HttpHandlerFn, authService: AuthService) {
    if (!isRefreshing) {
        isRefreshing = true;
        refreshTokenSubject.next(null);

        const refreshToken = authService.getRefreshToken();

        if (refreshToken) {
            return authService.refreshToken(refreshToken).pipe(
                switchMap((response: ApiResponse<AuthResponse>) => {
                    isRefreshing = false;
                    const newToken = response.data?.accessToken;

                    if (!response.isSuccess || !newToken) {
                        authService.logout();
                        refreshTokenSubject.error(new Error('Refresh failed'));
                        return throwError(() => new Error('Refresh failed'));
                    }

                    refreshTokenSubject.next(newToken);
                    return next(addToken(request, newToken));
                }),
                catchError((err) => {
                    isRefreshing = false;
                    authService.logout();
                    refreshTokenSubject.error(err);
                    return throwError(() => err);
                })
            );
        } else {
            isRefreshing = false;
            authService.logout();
            return throwError(() => new Error('No refresh token available'));
        }
    } else {
        return refreshTokenSubject.pipe(
            filter(token => token != null),
            take(1),
            switchMap(jwt => {
                return next(addToken(request, jwt!));
            })
        );
    }
}
