const loadPendingSamplesForSelect = async () => {
  try {
    const res = await apiCall('/soil-samples', 'GET');
    const select = document.getElementById('sampleSelect');
    select.innerHTML = '<option value="">Select a Sample</option>';

    const pendingSamples = res.data.filter(s => s.status === 'Pending');
    
    if(pendingSamples.length === 0) {
      select.innerHTML = '<option value="">No pending samples</option>';
      return;
    }

    pendingSamples.forEach(s => {
      const option = document.createElement('option');
      option.value = s._id;
      option.innerText = `${s.sampleId} - ${s.farmer.fullName}`;
      select.appendChild(option);
    });
  } catch (error) {
    showToast('Failed to load pending samples', 'error');
  }
};

const labResultForm = document.getElementById('labResultForm');

if (labResultForm) {
  labResultForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const sampleId = document.getElementById('sampleSelect').value;
    if (!sampleId) {
      showToast('Please select a sample', 'error');
      return;
    }

    const submitBtn = labResultForm.querySelector('button[type="submit"]');
    submitBtn.innerText = 'Generating...';
    submitBtn.disabled = true;

    const formData = {
      sampleId: sampleId,
      nitrogen: parseFloat(document.getElementById('nitrogen').value),
      phosphorus: parseFloat(document.getElementById('phosphorus').value),
      potassium: parseFloat(document.getElementById('potassium').value),
      pH: parseFloat(document.getElementById('pH').value),
      zinc: parseFloat(document.getElementById('zinc').value),
      iron: parseFloat(document.getElementById('iron').value),
      copper: parseFloat(document.getElementById('copper').value)
    };

    try {
      await apiCall('/reports', 'POST', formData);
      showToast('Report and recommendation generated successfully!', 'success');
      setTimeout(() => {
        window.location.href = 'admin-dashboard.html';
      }, 1500);
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      submitBtn.innerText = 'Generate Report & Recommendation';
      submitBtn.disabled = false;
    }
  });
}
