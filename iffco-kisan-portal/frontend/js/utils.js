// Configuration
const BASE_URL = 'http://localhost:5002/api';

// Toast Notification System
const showToast = (message, type = 'info') => {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerText = message;

  container.appendChild(toast);

  // Remove toast after animation
  setTimeout(() => {
    toast.remove();
  }, 3000);
};

// UI Helpers
const setButtonLoading = (btn, isLoading) => {
  const textSpan = btn.querySelector('.btn-text');
  const spinner = btn.querySelector('.spinner');
  
  if (isLoading) {
    btn.disabled = true;
    if(textSpan) textSpan.style.display = 'none';
    if(spinner) spinner.style.display = 'inline-block';
  } else {
    btn.disabled = false;
    if(textSpan) textSpan.style.display = 'inline-block';
    if(spinner) spinner.style.display = 'none';
  }
};

// Date Formatter
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};
