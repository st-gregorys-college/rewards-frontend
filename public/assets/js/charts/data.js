//!  ----------------------------------------------------------------------------------------------
//!
//!  data.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ----------------------------------------------------------------------------------------------


let yearGroupTotals = null;


/**
 * Calculates the total points for each year group
 * @return {Object} Total points for each year group 
 */
async function getYearGroupTotals() {
    const students = await firebase.database().ref('/Users/').once('value');
    const totals = {Year7: 0, Year8: 0, Year9: 0, Year10: 0, Year11: 0, Year12: 0};

    students.forEach(student => {
        if (!student.val()[getYear()]) return;
        totals[`Year${student.val().YearGroup}`] += Math.floor(parseInt(student.val()[getYear()]));
    });

    return totals;
}


/**
 * Populates the data for all graphs on the dashboard page
 */
async function populateDashboardGraphs() {
    if (!yearGroupTotals) yearGroupTotals = await getYearGroupTotals();

    populateStageChallengeGraph();
    populateYearTotalsGraph();
}


/**
 * Populates the data for the stage challenge graph
 */
function populateStageChallengeGraph() {
    const stageGroups = {4: [7 ,8], 5: [9, 10], 6: [11, 12]};
    const stageDropdown = document.getElementById('stageSelection').value;
    const selectedStage = stageGroups[stageDropdown];
    
    stageChart.data.labels = [`Year ${selectedStage[0]}`, `Year ${selectedStage[1]}`];

    stageChart.data.datasets[0].data[0] = yearGroupTotals[`Year${selectedStage[0]}`];
    stageChart.data.datasets[0].data[1] = yearGroupTotals[`Year${selectedStage[1]}`];

    // Change the colours of the bar depending on which year group has the most points
    // The year group with the most points will have a maroon bar
    if (selectedStage[0] < selectedStage[1]) {
        stageChart.data.datasets[0].backgroundColor = ['rgba(136, 0, 36, 0.4)','rgba(123, 180, 223, 0.4)'];
        stageChart.data.datasets[0].borderColor = ['rgba(136, 0, 36)','rgba(123, 180, 223)'];
    } else if (selectedStage[0] > selectedStage[1]) {
        stageChart.data.datasets[0].backgroundColor = ['rgba(123, 180, 223, 0.4)','rgba(136, 0, 36, 0.4)'];
        stageChart.data.datasets[0].borderColor = ['rgba(123, 180, 223)','rgba(136, 0, 36)'];
    } else {
        stageChart.data.datasets[0].backgroundColor = ['rgba(136, 0, 36, 0.4)','rgba(136, 0, 36, 0.4)'];
        stageChart.data.datasets[0].borderColor = 'rgba(136, 0, 36)';
    }

    stageChart.update();

    document.getElementById('stageChallengeChart').style.display = "flex";
    hideElement('stageChallengeTotals-Loader');
}


/**
 * Populates the data for the year totals graph
 */
function populateYearTotalsGraph() {
    for (i = 0; i <= 5; i++) {
        yearChart.data.datasets[0].data[i] = yearGroupTotals[`Year${i + 7}`];
    }

    yearChart.update();

    document.getElementById('yearTotalsChart').style.display = 'flex';
    hideElement('yearGroupTotals-Loader');
}






// TODO: REFACTOR THE FOLLOWING CODE
function updateRecentChart(greenStamps, positiveMerits, other) {

    // Update data
    totalsChart.data.datasets[0].data[0] = greenStamps;
    totalsChart.data.datasets[0].data[1] = positiveMerits;
    totalsChart.data.datasets[0].data[2] = other;
    
    // Update chart
    totalsChart.update();
}

async function getRecentPoints() {
    if (await isStudent()) {
        firebase.database().ref(`Logs/Students/${getUser()}`).on('value', async logs => {
            var totalGreenStamp = 0;
            var totalPositiveMerit = 0;
            var totalOther = 0;

            // Iterate through all log items
            logs.forEach(log => {

                // Tally up total points for each category
                if (log.val().Reason == 'Green Stamp') {
                        totalGreenStamp += parseInt(log.val().Points);

                } else if (log.val().Reason == "Positive Merit") {
                        totalPositiveMerit += parseInt(log.val().Points);

                } else {                    
                    totalOther += parseInt(log.val().Points);                    
                }
            });

            // Remove 0.5 from the student's profile
            if (totalOther.toString().includes('.')) {
                parseFloat(totalOther) - 0.5;
            }

            if (logs.val() == null && await isStudent()) {
                writeToElement(`last10Points-subHeading`, `You currently have no points awarded to you...`);
            } else {
                hideElement('last10Points-subHeading');
                showElement('recentPoints-Headings');
            }

            // Update chart data
            updateRecentChart(totalGreenStamp, totalPositiveMerit, totalOther);

            firebase.database().ref(`Logs/Students/${getUser()}`).limitToLast(10).on('value', logs => {
                var index = 1;
                var logItems = [];

                logs.forEach(log => {
                    logItems.push(log.val());
                });

                logItems.reverse();

                //Iterate through each log item
                logItems.forEach(log => {
                    var Staff = log.Staff;
                    var Reason = log.Reason;
                    
                    // Format time
                    const time = new Date(log.Time).toString();
                    var Day = time.substring(8, 10);
                    var Month = time.substring(4, 7);
                    var shortTime = convertTime(time.substring(16, 21));

                    var Time = `${Day} ${Month} - ${shortTime}`;

                    var logReason = (log.Reason == 'Green Stamp') ? `${log.Reason} x${log.Points}` : log.Reason;

                    writeToElement(`last10Points-${index}-RecordedBy`, Staff);
                    writeToElement(`last10Points-${index}-Reason`, logReason);
                    writeToElement(`last10Points-${index}-Time`, Time);

                    // Show last ten points item
                    showElement(`loadRecentPoints-${index}`);
                    showElement(`last10PointsUI-${index}`);

                    index++;
                });
            });
            
            // Hide loader
            hideElement('recentPoints-Loader');
        });
    } else {
        firebase.database().ref(`Logs/Staff/${getUser()}`).limitToLast(10).on('value', async logs => {
            var index = 1;
            var logItems = [];

            logs.forEach(log => {
                logItems.push(log.val());
            });

            if (logs.val() == null) {
                if (await isStaff()) writeToElement(`last10Points-subHeading`, `You haven't awarded any points to students yet...`);

            } else {
                hideElement('last10Points-subHeading');
                showElement('recentPoints-Headings');
            }

            logItems.reverse();

            // Iterate through each log item
            logItems.forEach(log => {
                var Student = log.Student;
                var Reason = log.Reason;
                var StudentNumber = log.StudentNumber;

                // Format time
                const time = new Date(log.Time).toString();
                var Day = time.substring(8, 10);
                var Month = time.substring(4, 7);
                var shortTime = convertTime(time.substring(16, 21));

                var Time = `${Day} ${Month} - ${shortTime}`;

                writeToElement(`last10Points-${index}-RecordedBy`, Student);
                writeToElement(`last10Points-${index}-Reason`, Reason);
                writeToElement(`last10Points-${index}-Time`, Time);

                setElementAttribute(`last10Points-${index}-Time`, 'fulltime', log.Time);
                setElementAttribute(`last10Points-${index}-RecordedBy`, 'studentNumber', StudentNumber);

                // Show last ten points item
                showElement(`last10PointsUI-${index}`);

                index++;
            });

            hideElement('recentPoints-Loader');
        });
        
    }
}