//!  ------------------------------------------------------------------------------------------
//!
//!  totals.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var totalsChartCanvas = document.getElementById('totalsChart').getContext('2d');

// Generate chart
var totalsChart = new Chart(totalsChartCanvas, {
    // Chart type
    type: 'bar',

    // Chart data
    data: {
        labels: ["Green Stamps", "Positive Merits", "Rewards"],
        datasets: [{
            label: '',
            backgroundColor: ['rgba(105, 224, 105, 0.4)','rgb(123, 180, 223, 0.4)','rgba(136, 0, 36, 0.4)'],
            borderColor: ['rgb(105, 224, 105)','rgb(123, 180, 223)','rgba(136, 0, 36)'],
            pointBackgroundColor:  'rgb(238, 179, 20)',
            borderWidth: '2',
            data: [],
        }],
        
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