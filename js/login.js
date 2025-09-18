// Modern Social Media Login System
document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const registerModal = document.getElementById('register-modal');
  const showRegisterBtn = document.getElementById('show-register');
  const closeRegisterBtn = document.getElementById('close-register');
  const passwordToggle = document.getElementById('password-toggle');
  const passwordInput = document.getElementById('login-password');
  const registerPasswordInput = document.getElementById('register-password');
  const passwordStrength = document.getElementById('password-strength');

  // Initialize
  initializeEventListeners();
  checkExistingSession();

  function initializeEventListeners() {
    // Login form
    loginForm.addEventListener('submit', handleLogin);
    
    // Register form
    registerForm.addEventListener('submit', handleRegister);
    
    // Modal controls
    showRegisterBtn.addEventListener('click', showRegisterModal);
    closeRegisterBtn.addEventListener('click', hideRegisterModal);
    registerModal.addEventListener('click', (e) => {
      if (e.target === registerModal) hideRegisterModal();
    });
    
    // Password toggle
    passwordToggle.addEventListener('click', togglePasswordVisibility);
    
    // Password strength checker
    registerPasswordInput.addEventListener('input', checkPasswordStrength);
    
    // Social login buttons
    document.getElementById('google-login').addEventListener('click', () => handleSocialLogin('google'));
    document.getElementById('facebook-login').addEventListener('click', () => handleSocialLogin('facebook'));
    document.getElementById('apple-login').addEventListener('click', () => handleSocialLogin('apple'));
    
    // Form validation
    setupFormValidation();
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') hideRegisterModal();
    });
  }

  // Login Handler
  async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const rememberMe = document.getElementById('remember-me').checked;
    
    if (!validateLoginForm(email, password)) return;
    
    setLoading('login-btn', true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Check if user exists
      const user = await authenticateUser(email, password);
      
      if (user) {
        // Create session
        const sessionData = {
          id: user.id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          plan: user.plan || 'free',
          loginTime: new Date().toISOString(),
          rememberMe: rememberMe
        };
        
        // Store session
        if (rememberMe) {
          localStorage.setItem('techtunes_session', JSON.stringify(sessionData));
        } else {
          sessionStorage.setItem('techtunes_session', JSON.stringify(sessionData));
        }
        
        // Show success message
        showNotification('Welcome back! Redirecting...', 'success');
        
        // Redirect after delay
        setTimeout(() => {
          const nextPage = getUrlParameter('next') || 'homepage.html';
          window.location.href = nextPage;
        }, 1000);
        
      } else {
        showNotification('Invalid email or password', 'error');
      }
      
    } catch (error) {
      showNotification('Login failed. Please try again.', 'error');
      console.error('Login error:', error);
    } finally {
      setLoading('login-btn', false);
    }
  }

  // Register Handler
  async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm').value;
    const agreeTerms = document.getElementById('agree-terms').checked;
    
    if (!validateRegisterForm(name, email, password, confirmPassword, agreeTerms)) return;
    
    setLoading('register-btn', true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Check if email already exists
      if (await userExists(email)) {
        showNotification('Email already registered', 'error');
        return;
      }
      
      // Create new user
      const newUser = await createUser({
        name,
        email,
        password,
        plan: 'free',
        avatar: null,
        createdAt: new Date().toISOString()
      });
      
      // Auto-login after registration
      const sessionData = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        avatar: newUser.avatar,
        plan: newUser.plan,
        loginTime: new Date().toISOString(),
        rememberMe: true
      };
      
      localStorage.setItem('techtunes_session', JSON.stringify(sessionData));
      
      showNotification('Account created successfully! Welcome to TechTunes!', 'success');
      
      setTimeout(() => {
        window.location.href = 'homepage.html';
      }, 1500);
      
    } catch (error) {
      showNotification('Registration failed. Please try again.', 'error');
      console.error('Register error:', error);
    } finally {
      setLoading('register-btn', false);
    }
  }

  // Social Login Handler
  async function handleSocialLogin(provider) {
    try {
      showNotification(`Connecting with ${provider}...`, 'info');
      
      // Simulate social login
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock social user data
      const socialUser = {
        id: `social_${provider}_${Date.now()}`,
        name: `User ${provider}`,
        email: `user@${provider}.com`,
        avatar: `https://via.placeholder.com/100?text=${provider.charAt(0).toUpperCase()}`,
        plan: 'free',
        provider: provider
      };
      
      const sessionData = {
        ...socialUser,
        loginTime: new Date().toISOString(),
        rememberMe: true
      };
      
      localStorage.setItem('techtunes_session', JSON.stringify(sessionData));
      
      showNotification(`Welcome! Connected with ${provider}`, 'success');
      
      setTimeout(() => {
        window.location.href = 'homepage.html';
      }, 1000);
      
    } catch (error) {
      showNotification(`${provider} login failed. Please try again.`, 'error');
      console.error(`${provider} login error:`, error);
    }
  }

  // Form Validation
  function validateLoginForm(email, password) {
    if (!email || !password) {
      showNotification('Please fill in all fields', 'error');
      return false;
    }
    
    if (!isValidEmail(email)) {
      showNotification('Please enter a valid email address', 'error');
      return false;
    }
    
    return true;
  }

  function validateRegisterForm(name, email, password, confirmPassword, agreeTerms) {
    if (!name || !email || !password || !confirmPassword) {
      showNotification('Please fill in all fields', 'error');
      return false;
    }
    
    if (name.length < 2) {
      showNotification('Name must be at least 2 characters', 'error');
      return false;
    }
    
    if (!isValidEmail(email)) {
      showNotification('Please enter a valid email address', 'error');
      return false;
    }
    
    if (password.length < 8) {
      showNotification('Password must be at least 8 characters', 'error');
      return false;
    }
    
    if (password !== confirmPassword) {
      showNotification('Passwords do not match', 'error');
      return false;
    }
    
    if (!agreeTerms) {
      showNotification('Please agree to the terms and conditions', 'error');
      return false;
    }
    
    return true;
  }

  // Utility Functions
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  function checkPasswordStrength() {
    const password = registerPasswordInput.value;
    const strength = calculatePasswordStrength(password);
    
    passwordStrength.className = 'password-strength';
    passwordStrength.classList.add(strength.level);
  }

  function calculatePasswordStrength(password) {
    let score = 0;
    let feedback = [];
    
    if (password.length >= 8) score += 1;
    else feedback.push('At least 8 characters');
    
    if (/[a-z]/.test(password)) score += 1;
    else feedback.push('Lowercase letter');
    
    if (/[A-Z]/.test(password)) score += 1;
    else feedback.push('Uppercase letter');
    
    if (/[0-9]/.test(password)) score += 1;
    else feedback.push('Number');
    
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    else feedback.push('Special character');
    
    if (score < 2) return { level: 'weak', feedback };
    if (score < 3) return { level: 'fair', feedback };
    if (score < 4) return { level: 'good', feedback };
    return { level: 'strong', feedback };
  }

  function togglePasswordVisibility() {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    passwordToggle.querySelector('.eye-icon').textContent = isPassword ? '🙈' : '👁️';
  }

  function showRegisterModal() {
    registerModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function hideRegisterModal() {
    registerModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    registerForm.reset();
    passwordStrength.className = 'password-strength';
  }

  function setLoading(buttonId, loading) {
    const button = document.getElementById(buttonId);
    if (loading) {
      button.classList.add('loading');
      button.disabled = true;
    } else {
      button.classList.remove('loading');
      button.disabled = false;
    }
  }

  function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    Object.assign(notification.style, {
      position: 'fixed',
      top: '20px',
      right: '20px',
      padding: '1rem 1.5rem',
      borderRadius: '8px',
      color: 'white',
      fontWeight: '500',
      zIndex: '10000',
      transform: 'translateX(100%)',
      transition: 'transform 0.3s ease',
      maxWidth: '300px',
      wordWrap: 'break-word'
    });
    
    // Set background color based on type
    const colors = {
      success: '#10b981',
      error: '#ef4444',
      warning: '#f59e0b',
      info: '#3b82f6'
    };
    notification.style.backgroundColor = colors[type] || colors.info;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
      notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after delay
    setTimeout(() => {
      notification.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 4000);
  }

  function setupFormValidation() {
    // Real-time email validation
    const emailInput = document.getElementById('login-email');
    emailInput.addEventListener('blur', function() {
      if (this.value && !isValidEmail(this.value)) {
        this.style.borderColor = '#ef4444';
      } else {
        this.style.borderColor = '';
      }
    });
  }

  function checkExistingSession() {
    const session = localStorage.getItem('techtunes_session') || sessionStorage.getItem('techtunes_session');
    if (session) {
      try {
        const sessionData = JSON.parse(session);
        const loginTime = new Date(sessionData.loginTime);
        const now = new Date();
        const hoursSinceLogin = (now - loginTime) / (1000 * 60 * 60);
        
        // If logged in within last 24 hours, redirect to homepage
        if (hoursSinceLogin < 24) {
          showNotification('Welcome back!', 'success');
          setTimeout(() => {
            window.location.href = 'homepage.html';
          }, 1000);
        }
      } catch (e) {
        // Invalid session data, clear it
        localStorage.removeItem('techtunes_session');
        sessionStorage.removeItem('techtunes_session');
      }
    }
  }

  function getUrlParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
  }

  // Mock API Functions (Replace with real API calls)
  async function authenticateUser(email, password) {
    // Mock user database
    const users = JSON.parse(localStorage.getItem('techtunes_users') || '[]');
    return users.find(user => user.email === email && user.password === password);
  }

  async function userExists(email) {
    const users = JSON.parse(localStorage.getItem('techtunes_users') || '[]');
    return users.some(user => user.email === email);
  }

  async function createUser(userData) {
    const users = JSON.parse(localStorage.getItem('techtunes_users') || '[]');
    const newUser = {
      id: `user_${Date.now()}`,
      ...userData,
      password: btoa(userData.password) // Simple encoding (use proper hashing in production)
    };
    users.push(newUser);
    localStorage.setItem('techtunes_users', JSON.stringify(users));
    return newUser;
  }
});
