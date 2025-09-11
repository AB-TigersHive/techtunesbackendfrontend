// js/lesson_island.js - Guitar Lesson Island Functionality

(function() {
  'use strict';

  // Difficulty levels configuration
  const DIFFICULTY_LEVELS = {
    beginner: {
      name: 'Beginner',
      description: 'Perfect for starting your guitar journey!',
      skills: ['Basic chords', 'Simple strumming', 'Fundamental techniques'],
      color: '#4CAF50',
      lessons: [
        'Open Chords (C, G, D, Em)',
        'Basic Strumming Patterns',
        'First Song: "Happy Birthday"',
        'Finger Placement Basics'
      ]
    },
    medium: {
      name: 'Medium',
      description: 'Build on your foundation with more complex techniques!',
      skills: ['Chord progressions', 'Fingerpicking', 'Intermediate songs'],
      color: '#FF9800',
      lessons: [
        'Barre Chords Introduction',
        'Fingerpicking Patterns',
        'Song: "Wonderwall"',
        'Rhythm Variations'
      ]
    },
    hard: {
      name: 'Hard',
      description: 'Challenge yourself with advanced techniques!',
      skills: ['Complex chords', 'Advanced rhythms', 'Solo techniques'],
      color: '#F44336',
      lessons: [
        'Advanced Barre Chords',
        'Complex Strumming',
        'Song: "Tears in Heaven"',
        'Solo Techniques'
      ]
    },
    expert: {
      name: 'Expert',
      description: 'Master-level techniques and professional skills!',
      skills: ['Advanced theory', 'Improvisation', 'Professional techniques'],
      color: '#9C27B0',
      lessons: [
        'Jazz Chord Progressions',
        'Advanced Fingerpicking',
        'Song: "Classical Gas"',
        'Improvisation Techniques'
      ]
    }
  };

  // Current selected difficulty
  let currentDifficulty = null;

  // Initialize the lesson island
  function init() {
    setupEventListeners();
    initializeFloatingSymbols();
    setupKeyboardNavigation();
    console.log('Guitar Lesson Island initialized');
  }

  // Setup event listeners
  function setupEventListeners() {
    // Difficulty path clicks
    document.querySelectorAll('.difficulty-path').forEach(path => {
      path.addEventListener('click', handleDifficultyClick);
      path.addEventListener('mouseenter', handleDifficultyHover);
      path.addEventListener('mouseleave', handleDifficultyLeave);
    });

    // Difficulty sign clicks
    document.querySelectorAll('.difficulty-sign').forEach(sign => {
      sign.addEventListener('click', handleDifficultyClick);
      sign.addEventListener('mouseenter', handleDifficultyHover);
      sign.addEventListener('mouseleave', handleDifficultyLeave);
    });

    // Guitar sign click
    const guitarSign = document.querySelector('.guitar-sign');
    if (guitarSign) {
      guitarSign.addEventListener('click', showGuitarInfo);
    }

    // Back button
    const backButton = document.querySelector('.back-button');
    if (backButton) {
      backButton.addEventListener('click', handleBackClick);
    }
  }

  // Handle difficulty selection
  function handleDifficultyClick(event) {
    const element = event.currentTarget;
    const difficulty = getDifficultyFromElement(element);
    
    if (difficulty) {
      selectDifficulty(difficulty);
      showDifficultyModal(difficulty);
    }
  }

  // Handle difficulty hover
  function handleDifficultyHover(event) {
    const element = event.currentTarget;
    const difficulty = getDifficultyFromElement(element);
    
    if (difficulty) {
      showDifficultyPreview(difficulty);
    }
  }

  // Handle difficulty leave
  function handleDifficultyLeave(event) {
    hideDifficultyPreview();
  }

  // Get difficulty level from element class
  function getDifficultyFromElement(element) {
    const classList = Array.from(element.classList);
    for (const className of classList) {
      if (className.includes('-path') || className.includes('-sign')) {
        const difficulty = className.replace('-path', '').replace('-sign', '');
        if (DIFFICULTY_LEVELS[difficulty]) {
          return difficulty;
        }
      }
    }
    return null;
  }

  // Select a difficulty level
  function selectDifficulty(level) {
    // Reset previous selection
    clearSelection();
    
    // Set new selection
    currentDifficulty = level;
    
    // Add visual feedback
    const paths = document.querySelectorAll('.difficulty-path');
    const signs = document.querySelectorAll('.difficulty-sign');
    
    paths.forEach(path => {
      if (path.classList.contains(`${level}-path`)) {
        path.classList.add('selected');
      }
    });
    
    signs.forEach(sign => {
      if (sign.classList.contains(`${level}-sign`)) {
        sign.classList.add('selected');
      }
    });

    // Store selection in localStorage
    localStorage.setItem('selectedDifficulty', level);
    
    console.log(`Selected difficulty: ${level}`);
  }

  // Clear current selection
  function clearSelection() {
    document.querySelectorAll('.difficulty-path, .difficulty-sign').forEach(element => {
      element.classList.remove('selected');
    });
  }

  // Show difficulty preview on hover
  function showDifficultyPreview(level) {
    const config = DIFFICULTY_LEVELS[level];
    if (!config) return;

    // Create or update preview tooltip
    let tooltip = document.getElementById('difficulty-preview');
    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.id = 'difficulty-preview';
      tooltip.className = 'difficulty-preview';
      document.body.appendChild(tooltip);
    }

    tooltip.innerHTML = `
      <h3>${config.name}</h3>
      <p>${config.description}</p>
      <ul>
        ${config.skills.map(skill => `<li>${skill}</li>`).join('')}
      </ul>
    `;

    // Position tooltip
    const rect = event.target.getBoundingClientRect();
    tooltip.style.left = `${rect.left + rect.width / 2}px`;
    tooltip.style.top = `${rect.top - 10}px`;
    tooltip.style.transform = 'translateX(-50%) translateY(-100%)';
    tooltip.style.display = 'block';
  }

  // Hide difficulty preview
  function hideDifficultyPreview() {
    const tooltip = document.getElementById('difficulty-preview');
    if (tooltip) {
      tooltip.style.display = 'none';
    }
  }

  // Show difficulty modal with detailed information
  function showDifficultyModal(level) {
    const config = DIFFICULTY_LEVELS[level];
    if (!config) return;

    const modal = createModal(`
      <div class="difficulty-modal">
        <div class="modal-header">
          <h2>${config.name} Level</h2>
          <button class="close-btn" onclick="closeModal()">&times;</button>
        </div>
        <div class="modal-content">
          <p class="description">${config.description}</p>
          <div class="skills-section">
            <h3>Skills You'll Learn:</h3>
            <ul>
              ${config.skills.map(skill => `<li>${skill}</li>`).join('')}
            </ul>
          </div>
          <div class="lessons-section">
            <h3>Sample Lessons:</h3>
            <ul>
              ${config.lessons.map(lesson => `<li>${lesson}</li>`).join('')}
            </ul>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
          <button class="btn btn-primary" onclick="startLessons('${level}')">Start Learning!</button>
        </div>
      </div>
    `);

    document.body.appendChild(modal);
  }

  // Create modal element
  function createModal(content) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = content;
    
    // Add modal styles
    const style = document.createElement('style');
    style.textContent = `
      .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        backdrop-filter: blur(5px);
      }
      .difficulty-modal {
        background: white;
        border-radius: 16px;
        padding: 0;
        max-width: 500px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
        box-shadow: 0 20px 40px rgba(0,0,0,0.3);
      }
      .modal-header {
        background: linear-gradient(135deg, #7c3aed, #4f46e5);
        color: white;
        padding: 20px;
        border-radius: 16px 16px 0 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .modal-header h2 {
        margin: 0;
        font-size: 24px;
      }
      .close-btn {
        background: none;
        border: none;
        color: white;
        font-size: 24px;
        cursor: pointer;
        padding: 0;
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: background 0.3s ease;
      }
      .close-btn:hover {
        background: rgba(255,255,255,0.2);
      }
      .modal-content {
        padding: 20px;
      }
      .description {
        font-size: 16px;
        color: #666;
        margin-bottom: 20px;
      }
      .skills-section, .lessons-section {
        margin-bottom: 20px;
      }
      .skills-section h3, .lessons-section h3 {
        color: #333;
        margin-bottom: 10px;
        font-size: 18px;
      }
      .skills-section ul, .lessons-section ul {
        list-style: none;
        padding: 0;
      }
      .skills-section li, .lessons-section li {
        padding: 8px 0;
        border-bottom: 1px solid #eee;
        position: relative;
        padding-left: 20px;
      }
      .skills-section li:before {
        content: '✓';
        position: absolute;
        left: 0;
        color: #4CAF50;
        font-weight: bold;
      }
      .lessons-section li:before {
        content: '♪';
        position: absolute;
        left: 0;
        color: #7c3aed;
        font-weight: bold;
      }
      .modal-actions {
        padding: 20px;
        border-top: 1px solid #eee;
        display: flex;
        gap: 10px;
        justify-content: flex-end;
      }
      .btn {
        padding: 10px 20px;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-weight: 600;
        transition: all 0.3s ease;
      }
      .btn-secondary {
        background: #f5f5f5;
        color: #666;
      }
      .btn-secondary:hover {
        background: #e0e0e0;
      }
      .btn-primary {
        background: linear-gradient(135deg, #7c3aed, #4f46e5);
        color: white;
      }
      .btn-primary:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(124,58,237,0.3);
      }
    `;
    document.head.appendChild(style);
    
    return modal;
  }

  // Close modal
  function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
      modal.remove();
    }
  }

  // Start lessons for selected difficulty
  function startLessons(level) {
    closeModal();
    
    // Store the selected difficulty
    localStorage.setItem('selectedDifficulty', level);
    
    // Show success message
    showNotification(`Starting ${DIFFICULTY_LEVELS[level].name} lessons!`, 'success');
    
    // Redirect to appropriate lesson path
    setTimeout(() => {
      switch(level) {
        case 'beginner':
          window.location.href = 'guitar_beginner_path.html';
          break;
        case 'medium':
          // TODO: Create medium path page
          alert(`Medium path coming soon!`);
          break;
        case 'hard':
          // TODO: Create hard path page
          alert(`Hard path coming soon!`);
          break;
        case 'expert':
          // TODO: Create expert path page
          alert(`Expert path coming soon!`);
          break;
        default:
          alert(`Redirecting to ${DIFFICULTY_LEVELS[level].name} lessons...`);
      }
    }, 1000);
  }

  // Show guitar information
  function showGuitarInfo() {
    const modal = createModal(`
      <div class="difficulty-modal">
        <div class="modal-header">
          <h2>🎸 Guitar Lesson Island</h2>
          <button class="close-btn" onclick="closeModal()">&times;</button>
        </div>
        <div class="modal-content">
          <p class="description">Welcome to your central hub for guitar learning! This island contains all the lessons and resources you need to master the guitar.</p>
          <div class="skills-section">
            <h3>How to Use This Island:</h3>
            <ul>
              <li>Choose your difficulty level by clicking on the paths or signs</li>
              <li>Each difficulty offers different challenges and techniques</li>
              <li>Start with Beginner if you're new to guitar</li>
              <li>Progress through levels as you improve</li>
            </ul>
          </div>
          <div class="lessons-section">
            <h3>Available Levels:</h3>
            <ul>
              <li>🟢 Beginner - Basic chords and strumming</li>
              <li>🟠 Medium - Intermediate techniques</li>
              <li>🔴 Hard - Advanced challenges</li>
              <li>🟣 Expert - Master-level skills</li>
            </ul>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-primary" onclick="closeModal()">Got it!</button>
        </div>
      </div>
    `);
    
    document.body.appendChild(modal);
  }

  // Handle back button click
  function handleBackClick(event) {
    // Add any cleanup or confirmation logic here
    console.log('Navigating back to homepage');
  }

  // Setup keyboard navigation
  function setupKeyboardNavigation() {
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeModal();
      }
    });
  }

  // Initialize floating symbols
  function initializeFloatingSymbols() {
    const symbols = ['♪','♫','♬','♭','♯','♩','♨','♮','𝄞','𝄢','𝄡','𝄽','𝄾','𝄿','𝅀','𝅁','𝅂'];
    const container = document.getElementById('floating-symbols');

    function createSymbol() {
      const s = document.createElement('div');
      s.className = 'musical-symbol';
      if (Math.random() < 0.3) s.classList.add('pulse');
      if (Math.random() < 0.2) s.classList.add('glow');
      s.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      s.style.left = Math.random() * 100 + '%';
      s.style.fontSize = (Math.random() * 2 + 1) + 'rem';
      s.style.animationDelay = Math.random() * 5 + 's';
      s.style.animationDuration = (Math.random() * 10 + 10) + 's';
      container.appendChild(s);
      setTimeout(() => s.remove(), 20000);
    }

    // Create initial symbols
    for (let i = 0; i < 8; i++) {
      setTimeout(createSymbol, i * 500);
    }
    
    // Continue creating symbols
    setInterval(createSymbol, 2000);

    // Mouse interaction with symbols
    document.addEventListener('mousemove', (e) => {
      const syms = document.querySelectorAll('.musical-symbol');
      const mx = e.clientX / window.innerWidth - 0.5;
      const my = e.clientY / window.innerHeight - 0.5;
      syms.forEach((sym, i) => {
        const speed = (i % 3 + 1) * 0.5;
        sym.style.transform = `translate(${mx * speed}px,${my * speed}px)`;
      });
    });
  }

  // Show notification
  function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Add notification styles
    const style = document.createElement('style');
    style.textContent = `
      .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 1001;
        animation: slideIn 0.3s ease;
      }
      .notification-success {
        background: #4CAF50;
      }
      .notification-info {
        background: #2196F3;
      }
      .notification-error {
        background: #F44336;
      }
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  // Load saved difficulty on page load
  function loadSavedDifficulty() {
    const saved = localStorage.getItem('selectedDifficulty');
    if (saved && DIFFICULTY_LEVELS[saved]) {
      selectDifficulty(saved);
    }
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      init();
      loadSavedDifficulty();
    });
  } else {
    init();
    loadSavedDifficulty();
  }

  // Make functions globally available
  window.selectDifficulty = selectDifficulty;
  window.showGuitarInfo = showGuitarInfo;
  window.closeModal = closeModal;
  window.startLessons = startLessons;

})();

