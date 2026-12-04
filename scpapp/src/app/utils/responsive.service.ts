import { Injectable, OnDestroy, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ResponsiveService implements OnDestroy {
  
  isMobile = signal(false);
  isTablet = signal(false);
  
  private mediaQueryMobile = window.matchMedia('(max-width: 480px)');
  private mediaQueryTablet = window.matchMedia('(max-width: 768px)');
  
  private changeListenerMobile = (e: MediaQueryListEvent) => this.isMobile.set(e.matches);
  private changeListenerTablet = (e: MediaQueryListEvent) => this.isTablet.set(e.matches);

  constructor() {
    this.initializeMediaQueries();
  }

  private initializeMediaQueries(): void {
    this.isMobile.set(this.mediaQueryMobile.matches);
    this.isTablet.set(this.mediaQueryTablet.matches);
    
    this.mediaQueryMobile.addEventListener('change', this.changeListenerMobile);
    this.mediaQueryTablet.addEventListener('change', this.changeListenerTablet);
  }

  ngOnDestroy(): void {
    this.mediaQueryMobile.removeEventListener('change', this.changeListenerMobile);
    this.mediaQueryTablet.removeEventListener('change', this.changeListenerTablet);
  }
}
