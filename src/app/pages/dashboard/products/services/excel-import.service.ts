import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

export interface ImportPreviewData {
    products: any[];
    errors: string[];
    totalRows: number;
}

@Injectable({
  providedIn: 'root'
})
export class ExcelImportService {

  constructor() { }

  parseExcel(file: File): Observable<{ success: boolean, data?: ImportPreviewData, error?: string }> {
    const resultSubject = new Subject<{ success: boolean, data?: ImportPreviewData, error?: string }>();
    
    const worker = new Worker(new URL('../workers/excel-parser.worker', import.meta.url), {
        type: 'module'
    });

    worker.onmessage = ({ data }) => {
      resultSubject.next(data);
      worker.terminate();
    };

    worker.onerror = (err) => {
      resultSubject.next({ success: false, error: 'Worker error: ' + err.message });
      worker.terminate();
    };

    file.arrayBuffer().then(buffer => {
      worker.postMessage({ buffer }, [buffer]);
    }).catch(err => {
      resultSubject.next({ success: false, error: 'Failed to read file buffer' });
      worker.terminate();
    });

    return resultSubject.asObservable();
  }
}
