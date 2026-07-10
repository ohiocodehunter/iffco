const loadRecommendation = async (id) => {
  try {
    const res = await apiCall(`/recommendations/${id}`, 'GET');
    const data = res.data;
    
    // Fill Farmer Details
    document.getElementById('r-name').innerText = data.farmer.fullName;
    document.getElementById('r-mobile').innerText = data.farmer.mobileNumber;
    document.getElementById('r-district').innerText = data.farmer.district;
    
    document.getElementById('r-sampleId').innerText = data.report.sample.sampleId;
    document.getElementById('r-date').innerText = formatDate(data.report.createdAt);
    document.getElementById('r-soilType').innerText = data.report.sample.soilType;

    // Fill Lab Results
    const tbody = document.getElementById('r-resultsTable');
    tbody.innerHTML = `
      <tr><td>Nitrogen (N)</td><td>${data.report.nitrogen} kg/ha</td><td><span class="badge ${data.report.nitrogenLevel.toLowerCase()}">${data.report.nitrogenLevel}</span></td></tr>
      <tr><td>Phosphorus (P)</td><td>${data.report.phosphorus} kg/ha</td><td><span class="badge ${data.report.phosphorusLevel.toLowerCase()}">${data.report.phosphorusLevel}</span></td></tr>
      <tr><td>Potassium (K)</td><td>${data.report.potassium} kg/ha</td><td><span class="badge ${data.report.potassiumLevel.toLowerCase()}">${data.report.potassiumLevel}</span></td></tr>
      <tr><td>pH</td><td>${data.report.pH}</td><td><span class="badge ${data.report.pHLevel.toLowerCase() === 'acidic' ? 'low' : data.report.pHLevel.toLowerCase() === 'alkaline' ? 'high' : 'medium'}">${data.report.pHLevel}</span></td></tr>
      <tr><td>Zinc (Zn)</td><td>${data.report.zinc} ppm</td><td>-</td></tr>
      <tr><td>Iron (Fe)</td><td>${data.report.iron} ppm</td><td>-</td></tr>
      <tr><td>Copper (Cu)</td><td>${data.report.copper} ppm</td><td>-</td></tr>
    `;

    // Fill Fertilizers
    const fertList = document.getElementById('r-fertilizers');
    fertList.innerHTML = '';
    data.fertilizers.forEach(f => {
      fertList.innerHTML += `<li style="margin-bottom: 0.8rem; border-bottom: 1px solid #A7F3D0; padding-bottom: 0.8rem;"><strong style="color: var(--primary-dark); display: block; font-size: 1.1rem;">${f.name}</strong> <span style="color: #047857; font-size: 0.95rem;">${f.reason}</span></li>`;
    });
    if (data.fertilizers.length === 0) fertList.innerHTML = '<li style="color: #047857;">No specific fertilizer required based on these parameters.</li>';

    // Fill Crops
    const cropList = document.getElementById('r-crops');
    cropList.innerHTML = '';
    data.crops.forEach(c => {
      cropList.innerHTML += `<li style="margin-bottom: 0.8rem; border-bottom: 1px solid #FDE68A; padding-bottom: 0.8rem;"><strong style="color: #B45309; display: block; font-size: 1.1rem;">${c.name}</strong> <span style="color: #92400E; font-size: 0.95rem;">${c.reason}</span></li>`;
    });
    if (data.crops.length === 0) cropList.innerHTML = '<li style="color: #92400E;">Consult local agriculture expert for crop selection.</li>';

  } catch (error) {
    showToast('Failed to load report data', 'error');
  }
};

const downloadPDF = () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  
  // Basic Styling
  doc.setFont("helvetica");
  
  // Header
  doc.setFontSize(22);
  doc.setTextColor(46, 125, 50); // Primary Green
  doc.text("CHIPCO Kisan Portal", 105, 20, null, null, "center");
  
  doc.setFontSize(14);
  doc.setTextColor(100, 100, 100);
  doc.text("Soil Test Report & Advisory", 105, 30, null, null, "center");
  
  doc.setLineWidth(0.5);
  doc.line(14, 35, 196, 35);

  // Farmer Details
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text(`Farmer Name: ${document.getElementById('r-name').innerText}`, 14, 45);
  doc.text(`Mobile: ${document.getElementById('r-mobile').innerText}`, 14, 52);
  doc.text(`District: ${document.getElementById('r-district').innerText}`, 14, 59);

  doc.text(`Sample ID: ${document.getElementById('r-sampleId').innerText}`, 120, 45);
  doc.text(`Date: ${document.getElementById('r-date').innerText}`, 120, 52);
  doc.text(`Soil Type: ${document.getElementById('r-soilType').innerText}`, 120, 59);

  // Table Data Preparation
  const tableRows = [];
  const trs = document.getElementById('r-resultsTable').querySelectorAll('tr');
  trs.forEach(tr => {
    const tds = tr.querySelectorAll('td');
    const row = [];
    tds.forEach(td => row.push(td.innerText));
    tableRows.push(row);
  });

  doc.autoTable({
    startY: 70,
    head: [['Parameter', 'Value', 'Status']],
    body: tableRows,
    theme: 'grid',
    headStyles: { fillColor: [46, 125, 50] }
  });

  let finalY = doc.lastAutoTable.finalY + 10;

  // Recommendations section
  doc.setFontSize(14);
  doc.setTextColor(46, 125, 50);
  doc.text("Recommendations", 14, finalY);
  finalY += 8;

  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text("Fertilizers Needed:", 14, finalY);
  finalY += 6;
  
  const fertLis = document.getElementById('r-fertilizers').querySelectorAll('li');
  fertLis.forEach(li => {
    doc.setFontSize(10);
    const text = li.innerText;
    const lines = doc.splitTextToSize(`- ${text}`, 180);
    doc.text(lines, 14, finalY);
    finalY += (lines.length * 5);
  });

  finalY += 5;
  doc.setFontSize(12);
  doc.text("Suitable Crops:", 14, finalY);
  finalY += 6;

  const cropLis = document.getElementById('r-crops').querySelectorAll('li');
  cropLis.forEach(li => {
    doc.setFontSize(10);
    const text = li.innerText;
    const lines = doc.splitTextToSize(`- ${text}`, 180);
    doc.text(lines, 14, finalY);
    finalY += (lines.length * 5);
  });

  // Footer
  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  doc.text("This is a computer-generated report.", 105, 280, null, null, "center");

  doc.save(`Soil_Report_${document.getElementById('r-sampleId').innerText}.pdf`);
};
