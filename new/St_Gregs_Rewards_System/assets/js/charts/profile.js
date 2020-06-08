//!  ------------------------------------------------------------------------------------------
//!
//!  profile.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

var profileChartCanvas = document.getElementById('profileChart').getContext('2d')

// Generate chart
var profileChart = new Chart(profileChartCanvas, {
    // Chart type
    type: 'doughnut',

    // Chart data
    data: {
      labels: ["Green Stamps", "Positive Merits", "Others"],
      datasets: [{
          label: '',
          backgroundColor: ['rgba(105, 224, 105, 0.4)','rgba(136, 0, 36, 0.4)','rgb(123, 180, 223, 0.4)'],
          borderColor: ['rgb(105, 224, 105)','rgba(136, 0, 36)','rgb(123, 180, 223)'],
          pointBackgroundColor:  'rgb(238, 179, 20)',
          borderWidth: '2',
          data: [0,0,0],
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