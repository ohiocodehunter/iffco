const loginForm = document.getElementById('loginForm');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const mobileNumber = document.getElementById('mobileNumber').value;
    const password = document.getElementById('password').value;
    
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    setButtonLoading(submitBtn, true);

    try {
      const res = await apiCall('/auth/login', 'POST', { mobileNumber, password });
      
      // Save token & user info
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      
      showToast('Login successful!', 'success');
      
      setTimeout(() => {
        if (res.user.role === 'admin') {
          window.location.href = 'admin-dashboard.html';
        } else {
          window.location.href = 'farmer-dashboard.html';
        }
      }, 1000);
      
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setButtonLoading(submitBtn, false);
    }
  });
}
