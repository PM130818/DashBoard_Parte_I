document.addEventListener('DOMContentLoaded', () => {
    fetchData();
});

async function fetchData() {
    try {
        const response = await fetch('data.json');
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();
        populateDashboard(data);
    } catch (error) {
        console.error('Fetch error:', error);
    }
}

function populateDashboard(data) {
    // Populate metrics cards
    const metricsContainer = document.querySelector('.metrics-cards');
    if (data.metrics && metricsContainer) {
        data.metrics.forEach(metric => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `<h3>${metric.title}</h3><p>${metric.value}</p>`;
            metricsContainer.appendChild(card);
        });
    }

    // Populate data table
    const tableBody = document.querySelector('.data-table tbody');
    if (data.transactions && tableBody) {
        data.transactions.forEach(tx => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${tx.id}</td>
                <td>${tx.product}</td>
                <td>${tx.date}</td>
                <td>$${tx.amount.toFixed(2)}</td>
            `;
            tableBody.appendChild(row);
        });
    }

    // Crear la gráfica de marketing
    createMarketingChart(data.transactions);
}

function createMarketingChart(transactions) {
    const canvas = document.getElementById('marketingChart');
    
    if (!canvas) {
        console.error('No se encontró el canvas para la gráfica');
        return;
    }
    
    const ctx = canvas.getContext('2d');
    
    // Preparar datos para la gráfica
    const platforms = transactions.map(tx => tx.product);
    const investments = transactions.map(tx => tx.amount);
    const dates = transactions.map(tx => tx.date);
    
    // Colores personalizados para cada plataforma
    const platformColors = {
        'Instagram Ads': 'rgba(193, 53, 132, 0.7)',
        'Facebook': 'rgba(66, 103, 178, 0.7)',
        'TikTok': 'rgba(0, 0, 0, 0.7)',
        'X': 'rgba(0, 0, 0, 0.7)'
    };
    
    const backgroundColors = platforms.map(platform => 
        platformColors[platform] || 'rgba(112, 88, 156, 0.7)'
    );
    
    // Calcular inversión total
    const totalInvestment = investments.reduce((sum, amount) => sum + amount, 0);
    
    // Crear la gráfica de barras
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: platforms,
            datasets: [{
                label: 'Inversión ($)',
                data: investments,
                backgroundColor: backgroundColors,
                borderColor: backgroundColors.map(color => color.replace('0.7', '1')),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        font: {
                            family: "'Times New Roman', Times, serif"
                        }
                    }
                },
                title: {
                    display: true,
                    text: `Distribución de Inversión en Marketing - Total: $${totalInvestment.toFixed(2)}`,
                    font: {
                        size: 16,
                        family: "'Times New Roman', Times, serif"
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.raw;
                            const percentage = ((value / totalInvestment) * 100).toFixed(1);
                            return `$${value.toFixed(2)} (${percentage}%)`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Inversión ($)',
                        font: {
                            family: "'Times New Roman', Times, serif"
                        }
                    },
                    ticks: {
                        font: {
                            family: "'Times New Roman', Times, serif"
                        },
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Plataforma',
                        font: {
                            family: "'Times New Roman', Times, serif"
                        }
                    },
                    ticks: {
                        font: {
                            family: "'Times New Roman', Times, serif"
                        }
                    }
                }
            }
        }
    });
}