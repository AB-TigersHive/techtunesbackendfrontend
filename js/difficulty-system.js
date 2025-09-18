// Difficulty System for TechTunes
// This system manages skill-based difficulty access for account holders

class DifficultySystem {
  constructor() {
    this.difficultyAccess = this.loadDifficultyAccess();
    this.skillLevel = this.loadSkillLevel();
    this.isAccountHolder = this.checkIfAccountHolder();
  }

  loadDifficultyAccess() {
    try {
      const stored = localStorage.getItem('user.difficultyAccess');
      return stored ? JSON.parse(stored) : {
        easy: true,
        medium: false,
        hard: false,
        expert: false
      };
    } catch (e) {
      console.error('Error loading difficulty access:', e);
      return {
        easy: true,
        medium: false,
        hard: false,
        expert: false
      };
    }
  }

  loadSkillLevel() {
    return localStorage.getItem('user.skillLevel') || 'never';
  }

  checkIfAccountHolder() {
    // Check if user has completed onboarding (account holder)
    const hasOnboarding = localStorage.getItem('onboarding.skillLevel');
    const hasDifficultyAccess = localStorage.getItem('user.difficultyAccess');
    return !!(hasOnboarding && hasDifficultyAccess);
  }

  // Check if user has access to a specific difficulty level
  hasAccess(difficulty) {
    if (!this.isAccountHolder) {
      // Freemium users get basic access (only easy)
      return difficulty === 'easy';
    }
    
    return this.difficultyAccess[difficulty] || false;
  }

  // Get available difficulty levels for the user
  getAvailableDifficulties() {
    if (!this.isAccountHolder) {
      return ['easy']; // Freemium users only get easy
    }

    const available = [];
    if (this.difficultyAccess.easy) available.push('easy');
    if (this.difficultyAccess.medium) available.push('medium');
    if (this.difficultyAccess.hard) available.push('hard');
    if (this.difficultyAccess.expert) available.push('expert');
    
    return available;
  }

  // Get locked difficulty levels
  getLockedDifficulties() {
    if (!this.isAccountHolder) {
      return ['medium', 'hard', 'expert']; // Freemium users can't access these
    }

    const locked = [];
    if (!this.difficultyAccess.medium) locked.push('medium');
    if (!this.difficultyAccess.hard) locked.push('hard');
    if (!this.difficultyAccess.expert) locked.push('expert');
    
    return locked;
  }

  // Apply difficulty restrictions to UI elements
  applyRestrictions() {
    this.restrictDifficultyButtons();
    this.restrictLessonPaths();
    this.restrictLessonCards();
    this.restrictSongLibrary();
    this.showSkillLevelInfo();
  }

  restrictDifficultyButtons() {
    const difficultyButtons = document.querySelectorAll('[data-difficulty]');
    const lockedDifficulties = this.getLockedDifficulties();

    difficultyButtons.forEach(button => {
      const difficulty = button.getAttribute('data-difficulty');
      
      if (lockedDifficulties.includes(difficulty)) {
        button.classList.add('locked');
        button.disabled = true;
        button.style.opacity = '0.5';
        button.style.pointerEvents = 'none';
        
        // Add lock icon
        if (!button.querySelector('.lock-icon')) {
          const lockIcon = document.createElement('span');
          lockIcon.className = 'lock-icon';
          lockIcon.innerHTML = '🔒';
          lockIcon.style.marginLeft = '8px';
          button.appendChild(lockIcon);
        }
      }
    });
  }

  restrictLessonPaths() {
    const lessonPaths = document.querySelectorAll('.difficulty-path[data-difficulty]');
    const lockedDifficulties = this.getLockedDifficulties();

    lessonPaths.forEach(path => {
      const difficulty = path.getAttribute('data-difficulty');
      
      if (lockedDifficulties.includes(difficulty)) {
        path.classList.add('locked');
        path.style.pointerEvents = 'none';
        path.style.cursor = 'not-allowed';
        
        // Update onclick to show locked message
        path.setAttribute('onclick', `showLockedMessage('${difficulty}')`);
      }
    });
  }

  restrictLessonCards() {
    const lessonCards = document.querySelectorAll('[data-lesson-difficulty]');
    const lockedDifficulties = this.getLockedDifficulties();

    lessonCards.forEach(card => {
      const difficulty = card.getAttribute('data-lesson-difficulty');
      
      if (lockedDifficulties.includes(difficulty)) {
        card.classList.add('locked-lesson');
        card.style.opacity = '0.6';
        card.style.pointerEvents = 'none';
        
        // Add overlay with lock message
        if (!card.querySelector('.lesson-lock-overlay')) {
          const overlay = document.createElement('div');
          overlay.className = 'lesson-lock-overlay';
          overlay.innerHTML = `
            <div style="
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              background: rgba(0, 0, 0, 0.8);
              color: white;
              padding: 1rem;
              border-radius: 8px;
              text-align: center;
              z-index: 10;
            ">
              <div style="font-size: 2rem; margin-bottom: 0.5rem;">🔒</div>
              <div>Unlock ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} level</div>
              <div style="font-size: 0.8rem; margin-top: 0.5rem;">Complete more lessons to advance!</div>
            </div>
          `;
          card.style.position = 'relative';
          card.appendChild(overlay);
        }
      }
    });
  }

  restrictSongLibrary() {
    const songItems = document.querySelectorAll('[data-song-difficulty]');
    const lockedDifficulties = this.getLockedDifficulties();

    songItems.forEach(item => {
      const difficulty = item.getAttribute('data-song-difficulty');
      
      if (lockedDifficulties.includes(difficulty)) {
        item.classList.add('locked-song');
        item.style.opacity = '0.5';
        item.style.pointerEvents = 'none';
        
        // Add lock indicator
        if (!item.querySelector('.song-lock')) {
          const lockIndicator = document.createElement('span');
          lockIndicator.className = 'song-lock';
          lockIndicator.innerHTML = '🔒';
          lockIndicator.style.marginLeft = '8px';
          item.appendChild(lockIndicator);
        }
      }
    });
  }

  showSkillLevelInfo() {
    // Add skill level indicator to the page
    const existingIndicator = document.querySelector('.skill-level-indicator');
    if (existingIndicator) {
      existingIndicator.remove();
    }

    const indicator = document.createElement('div');
    indicator.className = 'skill-level-indicator';
    indicator.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.9rem;
      z-index: 1000;
      border: 2px solid rgba(212, 158, 251, 0.3);
    `;

    if (this.isAccountHolder) {
      const skillNames = {
        'never': 'Beginner',
        'chords': 'Intermediate', 
        'songs': 'Advanced',
        'advanced': 'Expert'
      };
      
      indicator.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <span>🎵</span>
          <span>${skillNames[this.skillLevel] || 'Beginner'}</span>
          <span style="font-size: 0.8rem; opacity: 0.7;">(${this.getAvailableDifficulties().length}/4 levels)</span>
        </div>
      `;
    } else {
      indicator.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <span>🎵</span>
          <span>Free Trial</span>
          <span style="font-size: 0.8rem; opacity: 0.7;">(1/4 levels)</span>
        </div>
      `;
    }

    document.body.appendChild(indicator);
  }

  // Method to unlock next difficulty level (for progression)
  unlockNextLevel() {
    if (!this.isAccountHolder) return false;

    const currentLevels = this.getAvailableDifficulties();
    
    if (currentLevels.length === 1 && currentLevels.includes('easy')) {
      // Unlock medium
      this.difficultyAccess.medium = true;
    } else if (currentLevels.length === 2 && currentLevels.includes('medium')) {
      // Unlock hard
      this.difficultyAccess.hard = true;
    } else if (currentLevels.length === 3 && currentLevels.includes('hard')) {
      // Unlock expert
      this.difficultyAccess.expert = true;
    }

    // Save updated access
    localStorage.setItem('user.difficultyAccess', JSON.stringify(this.difficultyAccess));
    
    // Reapply restrictions
    this.applyRestrictions();
    
    return true;
  }

  // Get skill level display name
  getSkillLevelName() {
    const skillNames = {
      'never': 'Beginner',
      'chords': 'Intermediate',
      'songs': 'Advanced', 
      'advanced': 'Expert'
    };
    
    return skillNames[this.skillLevel] || 'Beginner';
  }

  // Check if user can access a specific feature
  canAccessFeature(feature) {
    const featureRequirements = {
      'advanced_lessons': ['hard', 'expert'],
      'expert_lessons': ['expert'],
      'premium_songs': ['medium', 'hard', 'expert'],
      'expert_songs': ['expert'],
      'progress_analytics': ['medium', 'hard', 'expert'],
      'custom_lessons': ['hard', 'expert']
    };

    if (!this.isAccountHolder) {
      return false; // Freemium users can't access premium features
    }

    const requiredLevels = featureRequirements[feature] || [];
    return requiredLevels.some(level => this.difficultyAccess[level]);
  }
}

// Initialize difficulty system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  window.difficultySystem = new DifficultySystem();
  window.difficultySystem.applyRestrictions();
  
  console.log('Difficulty System Initialized');
  console.log('Account Holder:', window.difficultySystem.isAccountHolder);
  console.log('Skill Level:', window.difficultySystem.getSkillLevelName());
  console.log('Available Difficulties:', window.difficultySystem.getAvailableDifficulties());
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DifficultySystem;
}
