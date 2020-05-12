var yearGroupDataGlobal = []

function generateYearTotalsChart(yearGroupData){

  yearGroupDataGlobal = yearGroupData
    var ctx = document.getElementById('yearTotalsChart').getContext('2d');

    var yearChart = new Chart(ctx, {
        // The type of chart we want to create
        type: 'line',

        // The data for our dataset
        data: {
            labels: ['Kindy', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 'Year 6', 'Year 7', 'Year 8', 'Year 9', 'Year 10', 'Year 11', 'Year 12'],
            datasets: [{
                label: '',
                backgroundColor: 'rgba(123, 180, 223, 0.6)',
                borderColor: 'rgba(136, 0, 36, 1)',
                pointBackgroundColor:  'rgb(238, 179, 20)',
                data: yearGroupDataGlobal,
            }]
        },

        // Configuration options go here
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
                  beginAtZero: true
                }     
            }]
            }
        }
    });
}


function generateStageChallengeChart(yearGroup1,yearGroup2){

  stageChart.data.datasets[0].data[0] = yearGroupDataGlobal[yearGroup1]
  stageChart.data.datasets[0].data[1] = yearGroupDataGlobal[yearGroup2]
  stageChart.data.labels = ["Year " + yearGroup1,"Year " + yearGroup2]
  if (yearGroupDataGlobal[yearGroup1] < yearGroupDataGlobal[yearGroup2]){
    stageChart.data.datasets[0].backgroundColor = ['rgba(123, 180, 223, 0.6)','rgba(136, 0, 36, 0.6)']
    stageChart.data.datasets[0].borderColor = ['rgba(136, 0, 36)','rgba(123, 180, 223)']
  } else if (yearGroupDataGlobal[yearGroup1] > yearGroupDataGlobal[yearGroup2]) {
    stageChart.data.datasets[0].backgroundColor = ['rgba(136, 0, 36, 0.6)','rgba(123, 180, 223, 0.6)']
    stageChart.data.datasets[0].borderColor = ['rgba(123, 180, 223)','rgba(136, 0, 36)']
  } else {
    stageChart.data.datasets[0].backgroundColor = ['rgba(136, 0, 36, 0.6)','rgba(136, 0, 36, 0.6)']
    stageChart.data.datasets[0].borderColor = 'rgba(123, 180, 223)'
  }

  stageChart.update();
}


function switchTableAndChart(heading) {
    if (heading == "yearTotals"){
        if (document.getElementById('yearTotalsChart').style.display === 'none') {
            getYearGroupTotals()
            document.getElementById('yearTotalsChart').style.display = 'flex'
            document.getElementById('yearTotalsToggle').innerText = 'View Table'
            hideElement('YearGroupTotals')
        } else  {
            hideElement('yearTotalsChart')
            document.getElementById('YearGroupTotals').style.display = 'flex'
            document.getElementById('yearTotalsToggle').innerText = 'View Graph'
        }
    }
    if (heading == "stageChallenge"){
      if (document.getElementById('stageChallengeChart').style.display === 'none') {
        generateStageChallengeChart("11","12");
        document.getElementById('stageChallengeChart').style.display = 'flex'
        document.getElementById('stageChallengeToggle').innerText = 'View Table'
        hideElement('stageChallengeTotals')
    } else  {
        hideElement('stageChallengeChart')
        document.getElementById('stageChallengeTotals').style.display = 'flex'
        document.getElementById('stageChallengeToggle').innerText = 'View Graph'
    }
    }
}

var ctx = document.getElementById('stageChallengeChart').getContext('2d');

var stageChart = new Chart(ctx, {
    // The type of chart we want to create
    type: 'bar',

    // The data for our dataset
    data: {
        labels: ["Year 11", "Year 12"],
        datasets: [{
            label: '',
            backgroundColor: 'rgba(123, 180, 223, 0.6)',
            borderColor: 'rgb(130,0,36)',
            pointBackgroundColor:  'rgb(238, 179, 20)',
            borderWidth: '2',
            data: [yearGroupDataGlobal[11],yearGroupDataGlobal[12]],
        }]
    },

    // Configuration options go here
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
              beginAtZero: true
            }   
        }]
        }
    }
});
