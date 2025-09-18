// Smooth Mouse Trail Cursor
class SmoothMouseTrail {
  constructor() {
    this.trail = [];
    this.maxTrailLength = 12;
    this.notes = ['♪', '♫', '♬', '♩', '♪', '♫', '♭', '♯'];
    this.lastTime = 0;
    this.throttleDelay = 12; // ~80fps for smoother trail
    
    this.init();
  }

  init() {
    // Create trail container
    this.trailContainer = document.createElement('div');
    this.trailContainer.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 9999;
    `;
    document.body.appendChild(this.trailContainer);

    // Add mouse move listener with throttling
    document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    
    // Add mouse leave listener
    document.addEventListener('mouseleave', () => this.clearTrail());
  }

  handleMouseMove(e) {
    const now = performance.now();
    if (now - this.lastTime < this.throttleDelay) return;
    this.lastTime = now;

    // Add new trail point
    this.trail.push({
      x: e.clientX,
      y: e.clientY,
      time: now,
      note: this.notes[Math.floor(Math.random() * this.notes.length)]
    });

    // Limit trail length
    if (this.trail.length > this.maxTrailLength) {
      this.trail.shift();
    }

    // Create smooth trail effect
    this.createTrailElement(e.clientX, e.clientY, this.trail.length);
  }

  createTrailElement(x, y, index) {
    const note = document.createElement('div');
    note.textContent = this.trail[this.trail.length - 1].note;
    
    // Smooth positioning with easing
    const delay = index * 50; // Stagger the appearance
    const scale = Math.max(0.5, 1.2 - (index * 0.15)); // Bigger scale, less reduction
    const opacity = Math.max(0.3, 1 - (index * 0.12)); // Higher minimum opacity
    
    note.style.cssText = `
      position: fixed;
      left: ${x - 20}px;
      top: ${y - 20}px;
      font-size: ${40 * scale}px;
      color: rgba(212, 158, 251, ${opacity});
      text-shadow: 
        0 0 20px rgba(212, 158, 251, ${opacity * 1.2}),
        0 0 40px rgba(212, 158, 251, ${opacity * 0.8}),
        0 0 60px rgba(212, 158, 251, ${opacity * 0.4}),
        0 0 80px rgba(212, 158, 251, ${opacity * 0.2});
      pointer-events: none;
      z-index: 9999;
      transform: scale(${scale}) rotate(${Math.random() * 360}deg);
      transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      animation: trailFloat 1.2s ease-out forwards;
      font-weight: bold;
    `;

    // Add custom animation
    if (!document.getElementById('trail-animation-style')) {
      const style = document.createElement('style');
      style.id = 'trail-animation-style';
      style.textContent = `
        @keyframes trailFloat {
          0% {
            opacity: 1;
            transform: scale(${scale}) rotate(${Math.random() * 360}deg) translateY(0);
          }
          30% {
            opacity: ${opacity * 0.9};
            transform: scale(${scale * 0.9}) rotate(${Math.random() * 360}deg) translateY(-5px);
          }
          60% {
            opacity: ${opacity * 0.7};
            transform: scale(${scale * 0.7}) rotate(${Math.random() * 360}deg) translateY(-15px);
          }
          100% {
            opacity: 0;
            transform: scale(${scale * 0.4}) rotate(${Math.random() * 360}deg) translateY(-40px);
          }
        }
      `;
      document.head.appendChild(style);
    }

    this.trailContainer.appendChild(note);

    // Smooth cleanup
    setTimeout(() => {
      if (note.parentNode) {
        note.style.transition = 'all 0.5s ease-out';
        note.style.opacity = '0';
        note.style.transform = 'scale(0.1) translateY(-50px)';
        setTimeout(() => {
          if (note.parentNode) note.remove();
        }, 500);
      }
    }, 1500);
  }

  clearTrail() {
    // Clear all trail elements
    while (this.trailContainer.firstChild) {
      this.trailContainer.removeChild(this.trailContainer.firstChild);
    }
    this.trail = [];
  }
}

// Initialize smooth mouse trail
document.addEventListener('DOMContentLoaded', () => {
  new SmoothMouseTrail();
});
  