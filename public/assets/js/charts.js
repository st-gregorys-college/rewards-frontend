//!  ------------------------------------------------------------------------------------------
//!
//!  charts.js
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


// var profileChartCanvas = document.getElementById('profileChart').getContext('2d')

// // Generate chart
// var profileChart = new Chart(profileChartCanvas, {
//     // Chart type
//     type: 'doughnut',

//     // Chart data
//     data: {
//       labels: ["Green Stamps", "Positive Merits", "Rewards"],
//       datasets: [{
//           label: '',
//           backgroundColor: ['rgba(105, 224, 105, 0.4)','rgb(123, 180, 223, 0.4)','rgba(136, 0, 36, 0.4)'],
//           borderColor: ['rgb(105, 224, 105)','rgb(123, 180, 223)','rgba(136, 0, 36)'],
//           pointBackgroundColor:  'rgb(238, 179, 20)',
//           borderWidth: '2',
//           data: [],
//       }],
//   },

//   // Chart configuration
//   options: {
    
//       responsive: true,
//       maintainAspectRatio: false,
      
//       title: {
//         display: true,
//         text: "Points Distribution"
//       },
//       legend: {
//           display: false,
//       },
//       elements: {
//           point: {
//               backgroundColor: 'rgba(126, 0, 1, 1)'
//           }
//       },
//       layout: {
//         padding:{
//           left: 20,
//           right: 50,
//           top: 50,
//           bottom: 50
//         }
//       },
//       scales: {
        
//         xAxes: [{
//           display: false,
//           gridLines: {
//             display: false,
//           }
//         }],
//         yAxes: [{
//           display: false,
//           gridLines: {
//               display:false
//           },
//           ticks: {
//             beginAtZero: true,
//             precision:0
//           }   
//       }]
//       },
//   }
// })


//! -------------------------------------------------------------------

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
            data: [],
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


//! -------------------------------------------------------------------


var pointsBreakdownChartCanvas = document.getElementById('pointsBreakdownChart').getContext('2d');

// Generate chart
var pointsBreakdownChart = new Chart(pointsBreakdownChartCanvas, {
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


//! -------------------------------------------------------------------


var yearGroupTotalsChartCanvas = document.getElementById('yearGroupTotalsChart').getContext('2d')

// Generate chart
var yearGroupTotalsChart = new Chart(yearGroupTotalsChartCanvas, {
    // Chart type
    type: 'bar',

    // Chart data
    data: {
        labels: ['Year 7', 'Year 8', 'Year 9', 'Year 10', 'Year 11', 'Year 12'],
        datasets: [{
            label: '',
            backgroundColor: 'rgba(123, 180, 223, 0.4)',
            borderColor: 'rgb(123, 180, 223)',
            pointBackgroundColor: 'rgb(238, 179, 20)',
            borderWidth: '2',
            data: [],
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
    }
})

//! -------------------------------------------------------------------


var houseChartCanvas = document.getElementById('houseTotalsChart').getContext('2d')

// Generate chart
var houseChart = new Chart(houseChartCanvas, {
    // Chart type
    type: 'bar',

    // Chart data
    data: {
        labels: ['Molloy', 'Laurentian', 'Donovan', 'Kilian'],
        datasets: [{
            label: '',
            backgroundColor: ['rgba(2, 84, 165, 0.4)','rgb(238, 64, 53, 0.4)','rgba(255, 223, 1, 0.4)','rgba(1, 135, 82, 0.4)'],
            borderColor: ['rgb(2, 84, 165)','rgb(238, 64, 53)','rgba(255, 223, 1)','rgba(1, 135, 82)'],
            pointBackgroundColor:  'rgb(238, 179, 20)',
            borderWidth: '2',
            data: [],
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
        }
    }
})
