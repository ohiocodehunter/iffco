// Auth State Checks
const checkAuth = (requiredRole = null) => {
  const userStr = localStorage.getItem('user');
  const token = localStorage.getItem('token');

  if (!token || !userStr) {
    window.location.href = 'login.html';
    return;
  }

  const user = JSON.parse(userStr);

  if (requiredRole && user.role !== requiredRole) {
    showToast('Unauthorized access', 'error');
    if (user.role === 'admin') window.location.href = 'admin-dashboard.html';
    else window.location.href = 'farmer-dashboard.html';
  }
};

// Logout handling
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
  });
}
