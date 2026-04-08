import { Injectable } from '@angular/core';
import { gsap } from 'gsap';

@Injectable({
  providedIn: 'root'
})
export class AnimationService {
  animateTextPop(selector: string) {
    gsap.fromTo(selector, 
      { scale: 0.8, opacity: 0 }, 
      { scale: 1.5, opacity: 1, duration: 0.5, ease: 'back.out', onComplete: () => {
        gsap.to(selector, { scale: 1, duration: 0.3 });
      }});
  }

  animateScreenEntrance(selector: string) {
    gsap.from(selector, { opacity: 0, y: 50, duration: 1, ease: 'power2.out' });
  }

  animateGameOver(selector: string) {
    const tl = gsap.timeline();
    tl.to(selector, { opacity: 0, duration: 0.2 })
      .to(selector, { opacity: 1, duration: 0.1, repeat: 5, yoyo: true })
      .fromTo(selector, { scale: 0.5 }, { scale: 1, duration: 1, ease: 'elastic.out' });
  }
  
  // Power-up flash effect
  animatePowerUpFlash() {
      gsap.to('body', { backgroundColor: '#ffffff', duration: 0.05, repeat: 3, yoyo: true, onComplete: () => {
          gsap.to('body', { backgroundColor: '#000000', duration: 0.1 });
      }});
  }
}
