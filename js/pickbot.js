// js/pickbot.js
document.addEventListener('DOMContentLoaded', () => {
  const isOnboarding = /\breg[0-9]*\.html$/i.test(window.location.pathname) ||
    document.body.dataset.onboarding === 'true' ||
    document.body.classList.contains('onboarding');

  document.querySelectorAll('.pickbot-image').forEach(imageElement => {
    // Use existing wrapper if present; otherwise create one
    let wrapper = imageElement.parentElement;
    const parentIsWrapper = wrapper && wrapper.classList && wrapper.classList.contains('pickbot-character');
    if (!parentIsWrapper) {
      wrapper = document.createElement('div');
      wrapper.className = 'pickbot-character';
      imageElement.parentNode.insertBefore(wrapper, imageElement);
      wrapper.appendChild(imageElement);
    }

    // Ensure arms exist exactly once
    const arms = {
      left: wrapper.querySelector('.pickbot-arm.left') || null,
      right: wrapper.querySelector('.pickbot-arm.right') || null,
    };

    ['left', 'right'].forEach(side => {
      if (!arms[side]) {
        const arm = document.createElement('div');
        arm.classList.add('pickbot-arm', side);
        arm.style.zIndex = '2';
        wrapper.appendChild(arm);
        arms[side] = arm;
      }
    });

    function positionArms() {
      const imageWidthPx = imageElement.offsetWidth;
      const imageHeightPx = imageElement.offsetHeight;
      if (!imageWidthPx || !imageHeightPx) return;

      // Use responsive sizing but keep our fixed proportions
      const scale = Math.max(0.7, Math.min(1.3, imageWidthPx / 210)); // scale based on ~210px baseline
      const armWidthPx = Math.round(65 * scale);
      const armHeightPx = Math.round(85 * scale);
      const sideOffsetPx = Math.round(22 * scale);

      // Left arm
      if (arms.left) {
        arms.left.style.width = armWidthPx + 'px';
        arms.left.style.height = armHeightPx + 'px';
        arms.left.style.top = '45%';
        arms.left.style.left = `-${sideOffsetPx}px`;
        arms.left.style.right = '';
        arms.left.style.transformOrigin = '80% 18%';
        arms.left.style.transform = 'translateY(-50%)';
      }

      // Right arm
      if (arms.right) {
        arms.right.style.width = armWidthPx + 'px';
        arms.right.style.height = armHeightPx + 'px';
        arms.right.style.top = '45%';
        arms.right.style.right = `-${sideOffsetPx}px`;
        arms.right.style.left = '';
        arms.right.style.transformOrigin = '20% 18%';
        arms.right.style.transform = 'translateY(-50%)';
      }
    }

    function readyPosition() {
      positionArms();
      // reflow on viewport changes to keep alignment
      window.addEventListener('resize', positionArms, { passive: true });
      window.addEventListener('orientationchange', positionArms, { passive: true });
    }

    if (imageElement.complete) {
      readyPosition();
    } else {
      imageElement.addEventListener('load', readyPosition, { once: true });
    }

    // Add gentle waving for onboarding pages on the right arm
    if (isOnboarding && wrapper && arms.right) {
      let direction = 1;
      let angleDeg = 0;
      const maxAngleDeg = 14; // peak rotation
      const stepPerFrameDeg = 1.0; // speed

      function wave() {
        angleDeg += direction * stepPerFrameDeg;
        if (angleDeg > maxAngleDeg || angleDeg < -maxAngleDeg) direction *= -1;
        // Preserve vertical centering and add rotation
        arms.right.style.transform = `translateY(-50%) rotate(${angleDeg}deg)`;
        requestAnimationFrame(wave);
      }

      // Start after first layout to avoid visual jump
      setTimeout(() => requestAnimationFrame(wave), 400);
    }
  });
});
