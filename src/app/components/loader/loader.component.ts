import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="vortex-overlay" *ngIf="show">
      <div class="loader-vortex">
        <div class="orbit-inner"></div>
        <div class="orbit-outer"></div>
        <div class="core-glow"></div>
      </div>
    </div>
  `,
  styles: [`
    .vortex-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100vh;
      background: rgba(15, 23, 42, 0.9); // Dark navy for contrast
      backdrop-filter: blur(15px);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 200000;

      [data-theme="dark"] & {
        background: rgba(18, 18, 18, 0.95);
      }
    }

    .loader-vortex {
      width: 80px;
      height: 80px;
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .orbit-outer {
      position: absolute;
      width: 100%;
      height: 100%;
      border-radius: 50%;
      border: 2px solid transparent;
      border-top: 2.5px solid #fff;
      border-left: 1.5px solid rgba(255, 255, 255, 0.2);
      animation: vortex-spin 2.2s cubic-bezier(0.445, 0.05, 0.55, 0.95) infinite;
      box-shadow: 0 0 20px rgba(255, 255, 255, 0.1);
    }

    .orbit-inner {
      position: absolute;
      width: 60%;
      height: 60%;
      border-radius: 50%;
      border: 2px solid transparent;
      border-bottom: 2.5px solid #fff;
      border-right: 1.5px solid rgba(255, 255, 255, 0.3);
      animation: vortex-spin-reverse 1.8s cubic-bezier(0.5, 0, 0.5, 1) infinite;
    }

    .core-glow {
      width: 8px;
      height: 8px;
      background: #fff;
      border-radius: 50%;
      box-shadow: 0 0 25px 4px rgba(255, 255, 255, 0.6);
      animation: core-pulse 1.5s ease-in-out infinite alternate;
    }

    @keyframes vortex-spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    @keyframes vortex-spin-reverse {
      from { transform: rotate(360deg); }
      to { transform: rotate(0deg); }
    }

    @keyframes core-pulse {
      from { opacity: 0.4; transform: scale(0.8); }
      to { opacity: 1; transform: scale(1.2); }
    }
  `]
})
export class LoaderComponent {
  private _show = false;

  @Input() 
  set show(value: boolean) {
    this._show = value;
    if (value) {
      setTimeout(() => {
        this._show = false;
      }, 2000);
    }
  }

  get show(): boolean {
    return this._show;
  }
}
