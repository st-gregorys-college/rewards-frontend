var yearGroupTotalData = database.ref('Users/Students/').on('value', function(snapshot) {
      var year0Totals = 0, year1Totals = 0, year2Totals = 0, year3Totals = 0, year4Totals = 0, year5Totals = 0
      ,year6Totals = 0, year7Totals = 0, year8Totals = 0, year9Totals = 0, year10Totals = 0, year11Totals = 0, year12Totals = 0
  
        snapshot.forEach(function(childSnapshot) {
            switch(childSnapshot.child("YearGroup").val()){
              case "K": 
                year0Totals += childSnapshot.child("Points").val();
                break;
              case "1": 
                year1Totals += childSnapshot.child("Points").val();
                break;
              case "2": 
                year2Totals += childSnapshot.child("Points").val();
                break;
              case "3": 
                year3Totals += childSnapshot.child("Points").val();
                break;
              case "4": 
                year4Totals += childSnapshot.child("Points").val();
                break;
              case "5": 
                year5Totals += childSnapshot.child("Points").val();
                break;
              case "6": 
                year6Totals += childSnapshot.child("Points").val();
                break;a
              case "7": 
                year7Totals += childSnapshot.child("Points").val();
                break;
              case "8": 
                year8Totals += childSnapshot.child("Points").val();
                break;
              case "9":
                year9Totals += childSnapshot.child("Points").val();
                break;
              case "10":
                year10Totals += childSnapshot.child("Points").val();
                break;
              case "11":
                year11Totals += childSnapshot.child("Points").val();
                break;
              case "12":
                year12Totals += childSnapshot.child("Points").val();
                break;
              default:
                console.log(`From Cohort Top Ten Function. Year group of current user is: ${childSnapshot.child("YearGroup").val()}`)
            }
        })
        
        // hideElement('yearGroupTotals-Loader')
        // showElement('group-totals-title-junior')
        // showElement('group-totals-title-senior')
        
    
        return [year0Totals,year1Totals,year2Totals,year3Totals,year4Totals,year5Totals,year6Totals,year7Totals,year8Totals,year9Totals,year10Totals,year11Totals,year12Totals]

    })

function generateYearTotalsChart(){
    var ctx = document.getElementById('yearTotalsChart').getContext('2d');

    var chart = new Chart(ctx, {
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
                data: [65,55,43,55,93,88,77,99,78,92,62,78,100],//yearGroupTotalData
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
        }
    });
}

function generateStageChallengeChart(yearGroup1,yearGroup2){
  var ctx = document.getElementById('stageChallengeChart').getContext('2d');

  var chart = new Chart(ctx, {
      // The type of chart we want to create
      type: 'bar',

      // The data for our dataset
      data: {
          labels: ["Year " + yearGroup1,"Year " + yearGroup2],
          datasets: [{
              label: '',
              backgroundColor: 'rgba(123, 180, 223, 0.6)',
              borderColor: 'rgba(136, 0, 36, 1)',
              pointBackgroundColor:  'rgb(238, 179, 20)',
              data: [55,43,55,93,88,77,99,78,92,62,78,100],//yearGroupTotalData needs to go here.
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
      }
  });
}

function switchTableAndChart(heading) {
    console.log(heading)
    if (heading == "yearTotals"){
        if (document.getElementById('yearTotalsChart').style.display === 'none') {
            generateYearTotalsChart();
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