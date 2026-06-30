/* ═══════════════════════════════════════════
   charts.js — 图表封装（绿色系）
   ═══════════════════════════════════════════ */

let pieChartInstance = null;
let barChartInstance = null;

function drawPieChart(canvasId, data) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  if (pieChartInstance) pieChartInstance.destroy();

  pieChartInstance = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: data.labels || ['已完成', '未完成'],
      datasets: [{
        data: data.values || [0, 1],
        backgroundColor: data.colors || ['#4CAF50', '#BDBDBD'],
        borderWidth: 0,
        cutout: '65%'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { family: 'Microsoft YaHei', size: 12 },
            padding: 16,
            color: '#757575'
          }
        }
      }
    }
  });
}

function drawBarChart(canvasId, data) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  if (barChartInstance) barChartInstance.destroy();

  barChartInstance = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: data.labels || ['一','二','三','四','五','六','日'],
      datasets: data.datasets || [{
        label: '完成数',
        data: [0,0,0,0,0,0,0],
        backgroundColor: '#8BC34A',
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1, color: '#757575' },
          grid: { color: '#BDBDBD33' }
        },
        x: {
          ticks: { color: '#757575' },
          grid: { display: false }
        }
      },
      plugins: { legend: { display: false } }
    }
  });
}

function drawCompareBarChart(canvasId, thisMonthData, lastMonthData) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  if (barChartInstance) barChartInstance.destroy();

  barChartInstance = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: thisMonthData.labels,
      datasets: [
        {
          label: '本月',
          data: thisMonthData.values,
          backgroundColor: '#388E3C',
          borderRadius: 4
        },
        {
          label: '上月',
          data: lastMonthData.values,
          backgroundColor: '#BDBDBD',
          borderRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1, color: '#757575' },
          grid: { color: '#BDBDBD33' }
        },
        x: {
          ticks: { color: '#757575' },
          grid: { display: false }
        }
      },
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { family: 'Microsoft YaHei', size: 11 },
            color: '#757575'
          }
        }
      }
    }
  });
}

window.drawPieChart = drawPieChart;
window.drawBarChart = drawBarChart;
window.drawCompareBarChart = drawCompareBarChart;
