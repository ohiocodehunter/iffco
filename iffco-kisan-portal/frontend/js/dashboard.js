// Logic for Farmer Dashboard
const loadFarmerData = async () => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user || user.role !== 'farmer') return;

  document.getElementById('welcomeText').innerText = `Welcome, ${user.fullName}`;

  try {
    // 1. Fetch Farmer Profile
    const profileRes = await apiCall('/auth/me', 'GET');
    const profile = profileRes.data;
    document.getElementById('farmLocation').innerText = `${profile.village || 'N/A'}, ${profile.district || 'N/A'}`;
    document.getElementById('farmLand').innerText = profile.landArea || '0';
    document.getElementById('farmCrop').innerText = profile.cropName || 'N/A';

    // 2. Fetch Soil Samples (Pending) and Reports (Completed)
    const samplesRes = await apiCall('/soil-samples', 'GET');
    const recommendationsRes = await apiCall('/recommendations', 'GET');
    
    const tableBody = document.getElementById('reportsTableBody');
    tableBody.innerHTML = '';

    // Merge Samples & Recommendations for a unified view
    const allItems = [];
    
    // Add pending samples
    samplesRes.data.forEach(s => {
      if(s.status === 'Pending') {
        allItems.push({
          date: s.collectionDate,
          id: s.sampleId,
          status: 'Pending',
          type: 'sample'
        });
      }
    });

    // Add completed recommendations
    recommendationsRes.data.forEach(r => {
      allItems.push({
        date: r.report.sample.collectionDate,
        id: r.report.sample.sampleId,
        status: 'Tested',
        type: 'recommendation',
        recId: r._id
      });
    });

    // Sort by date descending
    allItems.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (allItems.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="4">
        <div class="empty-state">
          <i class="fa-solid fa-folder-open"></i>
          <h3>No Reports Yet</h3>
          <p class="text-muted">You haven't requested any soil tests.</p>
        </div>
      </td></tr>`;
      return;
    }

    allItems.forEach(item => {
      const tr = document.createElement('tr');
      
      let actionBtn = '';
      if (item.status === 'Tested') {
        actionBtn = `<a href="report.html?id=${item.recId}" class="btn btn-primary" style="padding: 0.4rem 1rem; border-radius: 6px;">View Report</a>`;
      } else {
        actionBtn = `<span class="text-muted" style="font-size: 0.9rem;">Awaiting Lab</span>`;
      }

      tr.innerHTML = `
        <td>${formatDate(item.date)}</td>
        <td>${item.id}</td>
        <td><span class="badge ${item.status.toLowerCase()}">${item.status}</span></td>
        <td>${actionBtn}</td>
      `;
      tableBody.appendChild(tr);
    });

  } catch (error) {
    showToast('Failed to load dashboard data', 'error');
  }
};

// Logic for Admin Dashboard
const loadAdminData = async () => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user || user.role !== 'admin') return;

  try {
    const farmersRes = await apiCall('/farmers', 'GET');
    const samplesRes = await apiCall('/soil-samples', 'GET');
    const reportsRes = await apiCall('/reports', 'GET');

    document.getElementById('totalFarmers').innerText = farmersRes.count;
    document.getElementById('totalSamples').innerText = samplesRes.count;
    document.getElementById('totalReports').innerText = reportsRes.count;

    const tableBody = document.getElementById('adminSamplesTableBody');
    tableBody.innerHTML = '';

    const pendingSamples = samplesRes.data.filter(s => s.status === 'Pending');
    document.getElementById('totalSamples').innerText = pendingSamples.length;

    if (pendingSamples.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="5">
        <div class="empty-state">
          <i class="fa-solid fa-check-circle" style="color: var(--primary-color)"></i>
          <h3>All Caught Up</h3>
          <p class="text-muted">No pending samples require lab results.</p>
        </div>
      </td></tr>`;
      return;
    }

    pendingSamples.forEach(s => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${formatDate(s.collectionDate)}</td>
        <td>${s.sampleId}</td>
        <td>${s.farmer.fullName} (${s.farmer.mobileNumber})</td>
        <td><span class="badge pending">Pending</span></td>
        <td><a href="soil-report.html" class="btn btn-primary" style="padding: 0.4rem 1rem; border-radius: 6px;">Add Result</a></td>
      `;
      tableBody.appendChild(tr);
    });

  } catch (error) {
    showToast('Failed to load admin data', 'error');
  }
};
