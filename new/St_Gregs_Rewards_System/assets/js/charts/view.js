//!  ------------------------------------------------------------------------------------------
//!
//!  view.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function switchTableAndChart(heading) {

    // Change Year Totals chart view
    if (heading == "yearTotals") {

        // Show chart
        if (document.getElementById('yearTotalsChart').style.display === 'none') {
            document.getElementById('yearTotalsChart').style.display = 'flex';
            document.getElementById('yearTotalsChart').style.width = '100%';
            document.getElementById('yearTotalsToggle').innerText = 'View Table';

            hideElement('YearGroupTotals');
        } else  {
            hideElement('yearTotalsChart');

            document.getElementById('YearGroupTotals').style.display = 'flex';
            document.getElementById('yearTotalsToggle').innerText = 'View Graph';
        }
    }

    // Change Stage Challenge chart view
    if (heading == "stageChallenge") {

        // Show chart
        if (document.getElementById('stageChallengeChart').style.display === 'none') {
            updateStageChart();

            document.getElementById('stageChallengeChart').style.display = 'flex';
            document.getElementById('stageChallengeToggle').innerText = 'View Table';

            hideElement('stageChallengeTotals');
        } else  {
            hideElement('stageChallengeChart');

            document.getElementById('stageChallengeTotals').style.display = 'flex';
            document.getElementById('stageChallengeToggle').innerText = 'View Graph';
        }
    }

    // Change Total Points chart view
    if (heading == "totalPoints") {

        // Show chart
        if (document.getElementById('totalsChart').style.display === 'none') {
            document.getElementById('totalsChart').style.display = 'flex';
            document.getElementById('recent-points-button').innerText = 'View Recents';
            document.getElementById('recentPoints-Headings').style.display = 'none';

            hideElement('recent-points-list');
            totalsChart.update();
        } else  {
            hideElement('totalsChart');

            document.getElementById('recent-points-list').style.display = 'block';
            document.getElementById('recent-points-button').innerText = 'View Totals';
            document.getElementById('recentPoints-Headings').style.display = 'block';
        }
    }
}