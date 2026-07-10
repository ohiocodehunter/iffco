const registerForm = document.getElementById('registerForm');

if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    const submitBtn = registerForm.querySelector('button[type="submit"]');
    setButtonLoading(submitBtn, true);

    const formData = {
      fullName: document.getElementById('fullName').value,
      fatherName: document.getElementById('fatherName').value,
      mobileNumber: document.getElementById('mobileNumber').value,
      aadhaarNumber: document.getElementById('aadhaarNumber').value,
      village: document.getElementById('village').value,
      district: document.getElementById('district').value,
      state: document.getElementById('state').value,
      landArea: document.getElementById('landArea').value,
      cropName: document.getElementById('cropName').value,
      password: password
    };

    try {
      const res = await apiCall('/auth/register', 'POST', formData);
      
      // Save token & user info
      localStorage.setItem('token', res.token);
      localStorage.setItem('user', JSON.stringify(res.user));
      
      showToast('Registration successful!', 'success');
      
      setTimeout(() => {
        window.location.href = 'farmer-dashboard.html';
      }, 1000);
      
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setButtonLoading(submitBtn, false);
    }
  });
}
