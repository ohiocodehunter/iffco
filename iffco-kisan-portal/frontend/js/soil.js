const soilSampleForm = document.getElementById('soilSampleForm');

if (soilSampleForm) {
  soilSampleForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = soilSampleForm.querySelector('button[type="submit"]');
    setButtonLoading(submitBtn, true);

    const user = JSON.parse(localStorage.getItem('user'));

    const formData = {
      farmer: user.id,
      sampleId: document.getElementById('sampleId').value,
      soilType: document.getElementById('soilType').value,
      collectionDate: document.getElementById('collectionDate').value,
      moisture: document.getElementById('moisture').value,
      pH: document.getElementById('pH').value,
      nitrogen: document.getElementById('nitrogen').value,
      phosphorus: document.getElementById('phosphorus').value,
      potassium: document.getElementById('potassium').value,
      organicCarbon: document.getElementById('organicCarbon').value,
    };

    try {
      await apiCall('/soil-samples', 'POST', formData);
      showToast('Soil sample requested successfully', 'success');
      setTimeout(() => {
        window.location.href = 'farmer-dashboard.html';
      }, 1500);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setButtonLoading(submitBtn, false);
    }
  });
}
