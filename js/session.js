// Session Management Utility
class SessionManager {
  constructor() {
    this.sessionKey = 'techtunes_session';
    this.currentUser = null;
    this.init();
  }

  init() {
    this.loadSession();
    this.setupAutoRefresh();
  }

  // Load session from storage
  loadSession() {
    try {
      const sessionData = localStorage.getItem(this.sessionKey) || sessionStorage.getItem(this.sessionKey);
      if (sessionData) {
        this.currentUser = JSON.parse(sessionData);
        this.validateSession();
      }
    } catch (error) {
      console.error('Error loading session:', error);
      this.clearSession();
    }
  }

  // Validate session and check if still valid
  validateSession() {
    if (!this.currentUser) return false;

    const loginTime = new Date(this.currentUser.loginTime);
    const now = new Date();
    const hoursSinceLogin = (now - loginTime) / (1000 * 60 * 60);

    // Session expires after 24 hours
    if (hoursSinceLogin > 24) {
      this.clearSession();
      return false;
    }

    return true;
  }

  // Check if user is logged in
  isLoggedIn() {
    return this.currentUser && this.validateSession();
  }

  // Get current user data
  getCurrentUser() {
    return this.isLoggedIn() ? this.currentUser : null;
  }

  // Get user ID
  getUserId() {
    return this.isLoggedIn() ? this.currentUser.id : null;
  }

  // Get user name
  getUserName() {
    return this.isLoggedIn() ? this.currentUser.name : 'Guest';
  }

  // Get user email
  getUserEmail() {
    return this.isLoggedIn() ? this.currentUser.email : null;
  }

  // Get user plan
  getUserPlan() {
    return this.isLoggedIn() ? this.currentUser.plan : 'free';
  }

  // Get user avatar
  getUserAvatar() {
    return this.isLoggedIn() ? this.currentUser.avatar : null;
  }

  // Create new session
  createSession(userData, rememberMe = false) {
    const sessionData = {
      ...userData,
      loginTime: new Date().toISOString(),
      rememberMe: rememberMe
    };

    this.currentUser = sessionData;

    if (rememberMe) {
      localStorage.setItem(this.sessionKey, JSON.stringify(sessionData));
    } else {
      sessionStorage.setItem(this.sessionKey, JSON.stringify(sessionData));
    }

    this.dispatchLoginEvent();
  }

  // Update user data
  updateUser(updates) {
    if (!this.isLoggedIn()) return false;

    this.currentUser = { ...this.currentUser, ...updates };
    
    const sessionData = JSON.stringify(this.currentUser);
    if (this.currentUser.rememberMe) {
      localStorage.setItem(this.sessionKey, sessionData);
    } else {
      sessionStorage.setItem(this.sessionKey, sessionData);
    }

    this.dispatchUpdateEvent();
    return true;
  }

  // Clear session (logout)
  clearSession() {
    this.currentUser = null;
    localStorage.removeItem(this.sessionKey);
    sessionStorage.removeItem(this.sessionKey);
    this.dispatchLogoutEvent();
  }

  // Refresh session (extend login time)
  refreshSession() {
    if (!this.isLoggedIn()) return false;

    this.currentUser.loginTime = new Date().toISOString();
    
    const sessionData = JSON.stringify(this.currentUser);
    if (this.currentUser.rememberMe) {
      localStorage.setItem(this.sessionKey, sessionData);
    } else {
      sessionStorage.setItem(this.sessionKey, sessionData);
    }

    return true;
  }

  // Setup auto-refresh every 30 minutes
  setupAutoRefresh() {
    setInterval(() => {
      if (this.isLoggedIn()) {
        this.refreshSession();
      }
    }, 30 * 60 * 1000); // 30 minutes
  }

  // Check if user has specific plan
  hasPlan(requiredPlan) {
    const plans = ['free', 'basic', 'premium', 'pro'];
    const currentPlan = this.getUserPlan();
    const currentIndex = plans.indexOf(currentPlan);
    const requiredIndex = plans.indexOf(requiredPlan);
    
    return currentIndex >= requiredIndex;
  }

  // Check if user is premium
  isPremium() {
    return this.hasPlan('premium');
  }

  // Check if user is pro
  isPro() {
    return this.hasPlan('pro');
  }

  // Get session info for debugging
  getSessionInfo() {
    return {
      isLoggedIn: this.isLoggedIn(),
      user: this.getCurrentUser(),
      loginTime: this.currentUser?.loginTime,
      rememberMe: this.currentUser?.rememberMe
    };
  }

  // Event dispatching
  dispatchLoginEvent() {
    window.dispatchEvent(new CustomEvent('userLogin', { 
      detail: { user: this.currentUser } 
    }));
  }

  dispatchLogoutEvent() {
    window.dispatchEvent(new CustomEvent('userLogout', { 
      detail: { user: this.currentUser } 
    }));
  }

  dispatchUpdateEvent() {
    window.dispatchEvent(new CustomEvent('userUpdate', { 
      detail: { user: this.currentUser } 
    }));
  }

  // Require authentication (redirect if not logged in)
  requireAuth(redirectUrl = 'login.html') {
    if (!this.isLoggedIn()) {
      const currentUrl = window.location.href;
      const loginUrl = `${redirectUrl}?next=${encodeURIComponent(currentUrl)}`;
      window.location.href = loginUrl;
      return false;
    }
    return true;
  }

  // Get user preferences
  getUserPreferences() {
    if (!this.isLoggedIn()) return {};
    return this.currentUser.preferences || {};
  }

  // Update user preferences
  updatePreferences(preferences) {
    if (!this.isLoggedIn()) return false;
    
    const currentPrefs = this.getUserPreferences();
    const updatedPrefs = { ...currentPrefs, ...preferences };
    
    return this.updateUser({ preferences: updatedPrefs });
  }

  // Get user settings
  getUserSettings() {
    if (!this.isLoggedIn()) return {};
    return this.currentUser.settings || {};
  }

  // Update user settings
  updateSettings(settings) {
    if (!this.isLoggedIn()) return false;
    
    const currentSettings = this.getUserSettings();
    const updatedSettings = { ...currentSettings, ...settings };
    
    return this.updateUser({ settings: updatedSettings });
  }
}

// Create global session manager instance
window.sessionManager = new SessionManager();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SessionManager;
}
