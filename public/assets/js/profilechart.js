//!  ------------------------------------------------------------------------------------------
//!
//!  profilechart.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

// Global chart label options
// https://github.com/chartjs/chartjs-plugin-datalabels
Chart.helpers.merge(Chart.defaults.global.plugins.datalabels, {
    color: '#FFF',
    textShadowBlur: 2,
    textShadowColor: '#000',
    defaultFontSize: 19,
    textStrokeColor: 'grey',
    textStrokeWidth: '2',
    defaultFontSize: '40'
});


//! -------------------------------------------------------------------


var profileChartCanvas = document.getElementById('profileChart').getContext('2d')

// Generate chart
var profileChart = new Chart(profileChartCanvas, {
    // Chart type
    type: 'doughnut',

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
      
      title: {
        display: true,
        text: "Points Distribution"
      },
      legend: {
          display: false,
      },
      elements: {
          point: {
              backgroundColor: 'rgba(126, 0, 1, 1)'
          }
      },
      layout: {
        padding:{
          left: 20,
          right: 50,
          top: 50,
          bottom: 50
        }
      },
      scales: {
        
        xAxes: [{
          display: false,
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
})