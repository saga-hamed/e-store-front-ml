import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { ApiResponse } from '../../../../components/models/api-response.model';
import { GlobalSearchResponse } from '../models/search.model';

@Injectable({
    providedIn: 'root'
})
export class SearchService {
    private apiUrl = `${environment.apiUrl}`;
    private http = inject(HttpClient);

    search(query: string): Observable<ApiResponse<GlobalSearchResponse>> {
        return this.http.get<ApiResponse<GlobalSearchResponse>>(`${this.apiUrl}/search`, {
            params: { query }
        });
    }
}
