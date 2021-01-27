//!  ----------------------------------------------------------------------------------------------
//!
//!  data.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ----------------------------------------------------------------------------------------------


/**
 * Populates the data for all graphs on the dashboard page
 */
function populateDashboardGraphs() {
    firebase.database().ref('/Users/').on('value', students => {
        const totals = {Year7: 0, Year8: 0, Year9: 0, Year10: 0, Year11: 0, Year12: 0};

        students.forEach(student => {
            if (!student.val()[getYear()]) return;
            totals[`Year${student.val().YearGroup}`] += Math.floor(parseInt(student.val()[getYear()]));
        });

        populateStageChallengeGraph(totals);
        populateYearTotalsGraph(totals);
    });
}


/**
 * Populates the data for the stage challenge graph
 * @param {Object} yearGroupTotals Calculated totals of each year groups points
 */
function populateStageChallengeGraph(yearGroupTotals) {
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

    document.getElementById('stageChallengeChart').style = 'display: flex !important';
    hideElement('stageChallengeTotals-Loader');
}


/**
 * Populates the data for the year totals graph
 * @param {Object} yearGroupTotals Calculated totals of each year groups points      
 */
function populateYearTotalsGraph(yearGroupTotals) {
    for (i = 0; i <= 5; i++) {
        yearChart.data.datasets[0].data[i] = yearGroupTotals[`Year${i + 7}`];
    }

    yearChart.update();

    document.getElementById('yearTotalsChart').style = 'display: flex !important';
    hideElement('yearGroupTotals-Loader');
}


/**
 * Gets the last 10 logs for students and staff. Updates the student graph to show their
 * points allocation.
 * Students logs and graph are not automatically updating, staff logs are
 * automatically updating.
 * I think staff only need auto updates as they are awarding points and should see
 * changes to reflect their actions to ensure it went through correctly. Students on the
 * other hand can just refresh the page to get these updates.
 */
async function getRecentStudentLogs() {
    if (await isStudent()) {
        const totals = await getStudentTotaledPoints(getUser());

        // Student has no logs, and therefore no points either
        if (!totals.Logs.length) {
            writeToElement(`last10Points-subHeading`, `You currently have no points awarded to you...`);
            showElement('last10Points-subHeading');
            hideElement('recentPoints-Headings');
            return hideElement('recentPoints-Loader');
        }

        // Update chart values
        totalsChart.data.datasets[0].data[0] = totals.GreenStamps;
        totalsChart.data.datasets[0].data[1] = totals.PositiveMerits;
        totalsChart.data.datasets[0].data[2] = totals.RewardPoints;

        totalsChart.update();

        hideElement('last10Points-subHeading');
        showElement('recentPoints-Headings');

        // Display a list of the 10 most recent logs
        let index = 1;

        totals.Logs.reverse();

        totals.Logs.forEach(log => {
            if (index === 10) return; // Only show 10 logs

            log.Reason = log.Reason.replace(' x1', ''); // Some points are entered as x1. Removes this.
            if (log.Reason === 'Green Stamp') log.Reason = `${log.Reason} x${log.Points}`;

            writeToElement(`last10Points-${index}-RecordedBy`, formatStaffName(log.Staff));
            writeToElement(`last10Points-${index}-Reason`, log.Reason);
            writeToElement(`last10Points-${index}-Time`, new Date(log.Time).toString().substring(0, 10));

            // Show last ten points item
            showElement(`loadRecentPoints-${index}`);
            showElement(`last10PointsUI-${index}`);

            index++;
        });

        hideElement('recentPoints-Loader');
    } else {
        firebase.database().ref(`/Logs/Staff/${getUser()}/`).limitToLast(10).on('value', logs => {
            for (i = 1; i <= 10; i++) {
                writeToElement(`last10Points-${i}-RecordedBy`, '');
                writeToElement(`last10Points-${i}-Reason`, '');
                writeToElement(`last10Points-${i}-Time`, '');
            }

            if (!logs.val()) {
                writeToElement(`last10Points-subHeading`, `You haven't awarded any points to students yet...`);
                showElement('last10Points-subHeading');
                hideElement('recentPoints-Headings');
                return hideElement('recentPoints-Loader');
            }

            hideElement('last10Points-subHeading');
            showElement('recentPoints-Headings');

            // Display a list of 10 most recent logs
            let index = Object.keys(logs.val()).length || 10;

            logs.forEach(log => {
                log = log.val();

                if (index === 0) return; // Only show 10 logs

                log.Reason = log.Reason.replace(' x1', ''); // Some points are entered as x1. Removes this.
                if (log.Reason === 'Green Stamp') log.Reason = `${log.Reason} x${log.Points}`;

                writeToElement(`last10Points-${index}-RecordedBy`, log.Student);
                writeToElement(`last10Points-${index}-Reason`, log.Reason);
                writeToElement(`last10Points-${index}-Time`, new Date(log.Time).toString().substring(0, 10));

                setElementAttribute(`last10Points-${index}-Time`, 'fulltime', log.Time);
                setElementAttribute(`last10Points-${index}-RecordedBy`, 'studentNumber', log.StudentNumber);

                // Show last ten points item
                showElement(`last10PointsUI-${index}`);

                index--;
            });
            
            hideElement('recentPoints-Loader');
        });
    }
}