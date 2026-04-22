import { Injectable, signal, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { DOCUMENT } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private translate = inject(TranslateService);
  private document = inject(DOCUMENT);
  
  public currentLang = signal<string>('en');
  public isRtl = signal<boolean>(false);

  constructor() {
    this.initLanguage();
  }

  private initLanguage() {
    const savedLang = localStorage.getItem('lang') || 'ar';
    this.setLanguage(savedLang);
  }

  public setLanguage(lang: string) {
    this.translate.use(lang);
    this.currentLang.set(lang);
    localStorage.setItem('lang', lang);
    
    // Handle RTL
    const rtl = lang === 'ar';
    this.isRtl.set(rtl);
    
    const htmlTag = this.document.getElementsByTagName('html')[0] as HTMLHtmlElement;
    htmlTag.dir = rtl ? 'rtl' : 'ltr';
    htmlTag.lang = lang;
    
    if (rtl) {
      this.document.body.classList.add('rtl');
    } else {
      this.document.body.classList.remove('rtl');
    }
  }

  public toggleLanguage() {
    const nextLang = this.currentLang() === 'en' ? 'ar' : 'en';
    this.setLanguage(nextLang);
  }
}
