//!  ------------------------------------------------------------------------------------------
//!
//!  year.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


var yearChartCanvas = document.getElementById('yearTotalsChart').getContext('2d')

// Generate chart
var yearChart = new Chart(yearChartCanvas, {
    // Chart type
    type: 'line',

    // Chart data
    data: {
        labels: ['Year 7', 'Year 8', 'Year 9', 'Year 10', 'Year 11', 'Year 12'],
        datasets: [{
            label: '',
            backgroundColor: 'rgba(123, 180, 223, 0.4)',
            borderColor: 'rgb(130, 0, 36)',
            pointBackgroundColor:  'rgb(238, 179, 20)',
            borderWidth: '2',
            data: yearGroupDataGlobal,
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
                backgroundColor: 'rgba(126, 0, 1)'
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
        plugins:{
            datalabels: {
                display: false
            }
        }
    }
})
