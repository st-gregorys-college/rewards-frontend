//!  ------------------------------------------------------------------------------------------
//!
//!  stage.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


var stageChartCanvas = document.getElementById('stageChallengeChart').getContext('2d');

// Generate Chart
var stageChart = new Chart(stageChartCanvas, {
    // Chart type
    type: 'bar',

    // Chart data
    data: {
        labels: ["Year 11", "Year 12"],
        datasets: [{
            label: '',
            backgroundColor: 'rgba(123, 180, 223, 0.6)',
            borderColor: 'rgb(130,0,36)',
            pointBackgroundColor:  'rgb(238, 179, 20)',
            borderWidth: '2',
            data: [yearGroupDataGlobal[11],yearGroupDataGlobal[12]]
        }]
    },

    // Chart configuration
    options: {
        responsive: true,
        maintainAspectRatio: false,
        
        legend: {
            display: false,
        },
        elements: {
            point: {
                backgroundColor: 'rgba(126, 0, 1, 1)'
            }
        },
        scales: {
          xAxes: [{
            gridLines: {
              display: false,
            }
          }],
          yAxes: [{
            display: false,
            gridLines: {
                display:false
            },
            ticks: {
              beginAtZero: true,
              precision:0
            }   
        }]
        },
    }
});