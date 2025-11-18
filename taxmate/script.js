// Tax calculation form submission
document.getElementById('taxForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = {
        income: parseFloat(document.getElementById('income').value),
        age: parseInt(document.getElementById('age').value),
        deductions: parseFloat(document.getElementById('deductions').value),
        regime: document.getElementById('regime').value
    };
    
    fetch('/calculate-tax', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            displayTaxResults(data.tax_details);
            displayRecommendations(data.recommendations);
            updateTaxChart(data.tax_details);
        } else {
            alert('Error: ' + data.error);
        }
    });
});

// Display tax calculation results
function displayTaxResults(taxDetails) {
    const resultsDiv = document.getElementById('results');
    const taxDetailsDiv = document.getElementById('taxDetails');
    
    taxDetailsDiv.innerHTML = `
        <p><strong>Total Tax:</strong> ₹${taxDetails.total_tax.toLocaleString()}</p>
        <p><strong>Effective Tax Rate:</strong> ${taxDetails.effective_tax_rate}%</p>
        <p><strong>Take Home Salary:</strong> ₹${taxDetails.take_home.toLocaleString()}</p>
        <p><strong>Taxable Income:</strong> ₹${taxDetails.taxable_income.toLocaleString()}</p>
        <p><strong>Regime:</strong> ${taxDetails.regime.toUpperCase()}</p>
    `;
    
    resultsDiv.style.display = 'block';
}

// Display tax saving recommendations
function displayRecommendations(recommendations) {
    const recDiv = document.getElementById('recommendations');
    
    if (recommendations.length === 0) {
        recDiv.innerHTML = '<p>No specific recommendations available.</p>';
        return;
    }
    
    recDiv.innerHTML = recommendations.map(rec => `
        <div class="recommendation-card recommendation-${rec.priority} p-3 bg-light">
            <h6>${rec.title}</h6>
            <p class="mb-1">${rec.description}</p>
            <small class="text-muted">Potential Savings: ₹${rec.potential_savings.toLocaleString()}</small>
        </div>
    `).join('');
}

// Update tax chart
function updateTaxChart(taxDetails) {
    const ctx = document.getElementById('taxChart').getContext('2d');
    
    const data = {
        labels: ['Take Home', 'Tax Paid'],
        datasets: [{
            data: [taxDetails.take_home, taxDetails.total_tax],
            backgroundColor: ['#28a745', '#dc3545']
        }]
    };
    
    new Chart(ctx, {
        type: 'pie',
        data: data,
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Regime comparison
document.getElementById('compareBtn').addEventListener('click', function() {
    const income = parseFloat(document.getElementById('income').value);
    const age = parseInt(document.getElementById('age').value);
    const deductions = parseFloat(document.getElementById('deductions').value);
    
    if (!income) {
        alert('Please enter your income first');
        return;
    }
    
    fetch('/calculate-tax', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            income: income,
            age: age,
            deductions: deductions,
            regime: 'old'
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            const oldRegime = data.tax_details;
            
            fetch('/calculate-tax', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    income: income,
                    age: age,
                    deductions: deductions,
                    regime: 'new'
                })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    const newRegime = data.tax_details;
                    displayRegimeComparison(oldRegime, newRegime);
                }
            });
        }
    });
});

function displayRegimeComparison(oldRegime, newRegime) {
    const comparisonDiv = document.getElementById('comparisonResults');
    const betterRegime = oldRegime.total_tax < newRegime.total_tax ? 'Old' : 'New';
    const savings = Math.abs(oldRegime.total_tax - newRegime.total_tax);
    
    comparisonDiv.innerHTML = `
        <div class="regime-comparison">
            <h6>Better Regime: ${betterRegime}</h6>
            <p class="mb-1">Old Regime Tax: ₹${oldRegime.total_tax.toLocaleString()}</p>
            <p class="mb-1">New Regime Tax: ₹${newRegime.total_tax.toLocaleString()}</p>
            <p class="mb-0"><strong>Potential Savings: ₹${savings.toLocaleString()}</strong></p>
        </div>
    `;
}

// Tax savings calculator for insights page
function calculateSavings() {
    const current = parseFloat(document.getElementById('currentInvestment').value) || 0;
    const additional = parseFloat(document.getElementById('additionalInvestment').value) || 0;
    const taxRate = parseFloat(document.getElementById('taxSlab').value);
    
    const totalInvestment = current + additional;
    const maxDeduction = 150000; // Section 80C limit
    const deductibleAmount = Math.min(totalInvestment, maxDeduction);
    const taxSavings = deductibleAmount * taxRate;
    
    const resultDiv = document.getElementById('savingsResult');
    resultDiv.innerHTML = `
        <strong>Tax Savings Calculation:</strong><br>
        Total Investment: ₹${totalInvestment.toLocaleString()}<br>
        Deductible Amount: ₹${deductibleAmount.toLocaleString()}<br>
        Tax Savings: ₹${taxSavings.toLocaleString()}<br>
        Effective Investment: ₹${(totalInvestment - taxSavings).toLocaleString()}
    `;
    resultDiv.style.display = 'block';
}