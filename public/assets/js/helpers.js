//!  ----------------------------------------------------------------------------------------------
//!
//!  helpers.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ----------------------------------------------------------------------------------------------


/**
 * Get a list of the users authentication claims
 * 
 * @returns {Array} List of the auth claims
 */
async function getUserAuth() {
    const { currentUser } = firebase.auth();
    const { claims } = await currentUser.getIdTokenResult();
    
    const userClaims = [];

    USER_AUTH_LEVELS.forEach(authLevel => {
        if (!claims[authLevel]) return;

        userClaims.push(authLevel);
    });

    return userClaims;
}


/**
 * Gets the value corresponding to the provided key
 * 
 * @param {String} key Key of the value of which to be returned. 
 * One of the keys listed in the USER_AUTH_CLAIMS array
 */
async function getUserAuthValue(key) {
    const { currentUser } = firebase.auth();
    const { claims } = await currentUser.getIdTokenResult();

    return claims[key];
}


/**
 * Determine if the user is disabled or not
 * 
 * @returns {Boolean} User is disabled
 */
async function isDisabled() {
    const auth = await getUserAuth();

    return auth.includes('disabled');
}


/**
 * Determine if the user is a student or not
 * 
 * @returns {Boolean} User is a student
 */
async function isStudent() {
    const auth = await getUserAuth();

    return auth.includes('student');
}


/**
 * Determine if the user is staff or not
 * 
 * @returns {Boolean} User is staff
 */
async function isStaff() {
    const auth = await getUserAuth();
    
    return auth.includes('staff');
}


/**
 * Determine if the user is student services or not
 * 
 * @returns {Boolean} User is student services
 */
async function isStudentServices() {
    const auth = await getUserAuth();
    
    return auth.includes('studsvcs');
}


/**
 * Determine if the user is a year coordinator or not
 * 
 * @returns {Boolean} User is a year coordinator
 */
async function isYearCoordinator() {
    const auth = await getUserAuth();
    
    return auth.includes('yearco');
}


/**
 * Determine if the user is an administrator or not
 * 
 * @returns {Boolean} User is an administrator
 */
async function isAdministrator() {
    const auth = await getUserAuth();
    
    return auth.includes('admin');
}


/**
 * Determine if the user is a system administrator or not
 * 
 * @returns {Boolean} User is a system administrator
 */
async function isSystemAdministrator() {
    const auth = await getUserAuth();
    
    return auth.includes('sysadmin');
}


/**
 * Writes an audit log when a user tries to access 
 * a page they are unauthorised to access
 */
function unauthorisedAccess(page) {
    createAuditLog(`Attempted to access ${page} page`, 'security');
    return redirect('/');
}


/**
 * Get the current page path without "/"
 * 
 * @return {String} Current page path
 */
function pagePath() {
    return window.location.pathname.replace(/\//g, '');
}


/**
 * Gets the key and value pair for the page search query
 */
function pageQuery() {
    const query = window.location.search.split('=');

    return {
        key: query[0].replace('?', ''),
        value: query[1]
    };
}


/**
 * Redirects to a specified page
 */
function redirect(path) {
    window.location.href = path;
}


/**
 * Get the currently logged in username
 */
function getUser() {
    return firebase.auth().currentUser.email.split('@')[0];
}


/**
 * Get the currently logged in users name
 */
function getUserName() {
    return firebase.auth().currentUser.displayName;
}


/**
 * Sign out user
 */
async function signOut() {
    createAuditLog('Deauthenticated', 'success');

    firebase.auth().signOut();
}


/**
 * Displays the students points balance in the navbar
 */
function displayUserPoints() {
    const points = document.getElementsByClassName('nav-points')[0];

    firebase.database().ref(`/Users/${getUser()}/Points`).on('value', rawPoints => {
        points.innerText = `Points: ${Math.floor(rawPoints.val())}`;
        points.classList.remove('hidden');
    });
}


/**
 * Displays the users authentication type in the navbar
 */
async function displayUserType() {
    const label = document.getElementsByClassName('nav-usertype')[0];

    if (await isSystemAdministrator()) return label.innerText = 'System Administrator';
    if (await isAdministrator()) return label.innerText = 'Administrator';
    if (await isStudentServices()) return label.innerText = 'Student Services';
    if (await isYearCoordinator()) return label.innerText = 'Year Coordinator';
    if (await isStaff()) return label.innerText = 'Staff';

    if (await isStudent()) {
        const student = await (await firebase.database().ref(`/Users/${getUser()}/`).once('value')).val();

        label.innerText = `Year ${student.YearGroup} | ${student.HomeRoom}`;
    }
}


/**
 * Displays the users avatar in the navbar
 */
async function displayUserAvatar() {
    const initials = document.getElementsByClassName('nav-initials')[0];
    const avatar = document.getElementsByClassName('nav-avatar')[0];
    const username = document.getElementsByClassName('nav-username')[0];

    const displayName = firebase.auth().currentUser.displayName;

    username.innerText = displayName[0].toUpperCase() + displayName.substring(1);
    
    if (await isStaff()) {
        return initials.innerText = getUser().substring(0, 2).toUpperCase();
    }

    if (await isStudent()) {
        avatar.style = `background-image: url(${await getProfilePicture()});`;
    }
}


/**
 * Gets the users profile picture url
 */
async function getProfilePicture(user) {
    let profileURL = null;
    let profileUser = user || getUser();

    profileURL = await (
        await firebase.database().ref(`/Users/${profileUser}/ProfileURL/`).once('value')
    ).val();

    return profileURL || '/assets/img/user.png';
}


/**
 * Gets the point modifiers for each year group
 * 
 * @param {String} yearGroup Specify year group
 * @return {Number} Point modifier for specified year group
 * @return {Array} Array of point modifiers for each year group
 */
async function getPointMod(yearGroup) {
    let pointMod = [];

    // If no year group is specified, return the values of all year groups
    if (!yearGroup) {
        const pointModifiers = await (
            await firebase.database().ref('/Items/PointModifiers/').once('value')
        ).val();

        // Only year 7 - 12
        for (i = 7; i <= 12; i++) {
            pointMod[i] = parseInt(pointModifiers['Year' + i]);
        }

        return pointMod;
    } else {
        return await (
            await firebase.database().ref(`/Items/PointModifiers/Year${yearGroup}/`).once('value')
        ).val();
    }
}


/**
 * Creates an audit log entry for user actions
 * 
 * @param {String} action Action being performed by user
 * @param {String} type Type of action being performed by user
 */
async function createAuditLog(action, type) {
    firebase.database().ref(`/Logs/Audit/`).push({
        Time: getTime(),
        UserID: getUser(),
        Action: action,
        Type: type,
        Username: getUserName(),
    });
} 


/**
 * Hides the page loader and shows the page content
 */
function loadPage() {
    document.getElementById('page-content').classList.toggle('hidden');
    document.getElementsByClassName('page-loader')[0].classList.toggle('hidden');
}


/**
 * Makes a post request to a specified API path.
 * Applies uid authentication
 * 
 * @param {String} path URL path of the request resource
 */
async function postRequest(path) {
    const uid = firebase.auth().currentUser.uid;
    const url = API_URL + path;
    const auth = (path.includes('?')) ? `&uid=${uid}` : `?uid=${uid}`;

    return await axios.post(url + auth);
}


/**
 * Makes a get request to a specified API path
 * 
 * @param {*} path URL path of the request resource
 */
async function getRequest(path) {
    const uid = firebase.auth().currentUser.uid;
    const url = API_URL + path;

    return await axios.get(url + `?uid=${uid}`);
}


/**
 * Converts the lower case staff username to a formatted version
 * 
 * @param {String} user Username of a staff member
 * @returns {String} Formatted version of staff username
 */
function formatStaffName(user) {
    const special = ['mobrien', 'boflynn'];

    if (user.substring(1,3) == 'mc') {
        return `${user[0].toUpperCase()} ${user[1].toUpperCase() + user[2] + user[3].toUpperCase() + user.substring(4)}`;
    }

    if (user.includes(special)) {
        return `${user[0].toUpperCase()} ${user[1].toUpperCase() + "'" + user[2].toUpperCase() + user.substring(3)}`;
    }

    return `${user[0].toUpperCase()} ${user[1].toUpperCase() + user.substring(2)}`;
}


/**
 * Gets all student logs and calculates the total for each category of point type
 * 
 * @param {String} student Students student number
 * @returns {Object} Grouped total of each category of point type
 */
async function getStudentTotaledPoints(student) {
    const logs = await firebase.database().ref(`/Logs/Students/${student}/`).once('value');
    const totals = {GreenStamps: 0, PositiveMerits: 0, RewardPoints: 0, Logs: []};

    logs.forEach(log => {
        let reason = log.val().Reason;
        let points = Math.floor(parseInt(log.val().Points));

        // Sort and total each type of log item
        if (reason === 'Positive Merit') {
            totals.PositiveMerits += points;
        } else if (reason === 'Green Stamp') {
            totals.GreenStamps += points;
        } else {
            totals.RewardPoints += points;
        }

        totals.Logs.push(log.val());
    });

    return totals;
}


/**
 * Get a tally of a students Green Stamps for the current year.
 */
async function getStudentGreenStamps(student) {
    const logs = await firebase.database().ref(`/Logs/Students/${student}/`).once('value');
    const currentYear = (new Date()).getFullYear()
    let greenStamps = 0

    logs.forEach(log => {
        const reason = log.val().Reason;
        const year = (new Date(log.val().Time)).toString().substring(11,15);
        let points = Math.floor(parseInt(log.val().Points));

        // Sort and total each type of log item
        if (reason === 'Green Stamp' && year == currentYear) {
            greenStamps += points;
        }
    });

    return greenStamps;
}


/**
 * Returns a list of merits from the specified year from a specified year group
 * and sorts them into actioned and unactioned arrays
 * 
 * @param {String} currentYear Current calendar year
 * @param {String} yearGroup Year group to query
 * @returns {Object} List of actioned and unactioned merits
 */
async function getStudentMerits(currentYear, yearGroup) {
    if (!currentYear) currentYear = getYear();

    const merits = {
        Actioned: [],
        Unactioned: [],
    };

    if (yearGroup) {
        const yearStudentsTemp = await getStudents('Name', 'asc', yearGroup);
        const meritStudents = await firebase.database().ref(`/Logs/Merits/${currentYear}/`).once('value');

        const yearStudents = [];

        yearStudentsTemp.forEach(student => { yearStudents.push(student.StudentNumber) });

        const merits = {
            Actioned: [],
            Unactioned: [],
        };

        meritStudents.forEach(student => {
            if (!yearStudents.includes(student.key)) return;

            student.forEach(merit => {
                if (merit.val().Actioned) {
                    merits.Actioned.push(merit.val());
                } else {
                    merits.Unactioned.push(merit.val());
                }
            });
        });
    } else {
        const students = await firebase.database().ref(`/Logs/Merits/${currentYear}/`).once('value');

        
    }

    return merits;
}


/**
 * Calculate the percentage of two numbers
 *  
 * @param {Number} total Total
 * @param {Number} current Current number
 */
function calculatePercentage(total, current) {
    return parseInt(100 - (((total - current) / total) * 100));
}


/**
 * Converts an object into a csv format ready for download
 * 
 * Must be in the following format:
 * - nodeID
 *      - key
 *      - key 
 * 
 * @param {String} data JSON data from the database
 */
function exportToCSV(data, filename) {
    const ids = Object.keys(data);
    const array = ['\n'];

    // Find the longest header group to use a default
    let tempHeaders = [];

    ids.forEach(id => {
        const keys = Object.keys(data[id]);

        if (keys.length > tempHeaders.length) {
            tempHeaders = keys;
        }
    });

    // Add headers to the start of the array
    array.unshift(tempHeaders.join(','));
    array.unshift(' ');

    // Add values to the array with new lines after each student
    ids.forEach(id => {

        // Check to see if the headers match with the model
        let tempValues = [];

        tempHeaders.forEach(header => {
            let index = data[id][header];

            if (index) {

                // Convert epoch to standard time
                if (header === 'Time') {
                    tempValues.push(new Date(index).toString().split('GMT')[0]);
                } else {
                    tempValues.push(
                        '"' + index.toString().replace('\r\n', '') + '"'
                    );
                }
            } else {
                tempValues.push('');
            }
        });

        tempValues.push('\n');

        // Remove first element which is blank and join array
        array.push(tempValues.join(','));
    });

    const csv = array.join(',');

    downloadFile(csv, filename);
}


/**
 * Downloads a file with specified data, filename and format
 * 
 * @param {String} data Text data to be downloaded in file
 * @param {String} filename Filename including extension
 */
function downloadFile(data, filename) {
    const blob = new Blob([data]);
    const element = window.document.createElement("A");

    element.href = window.URL.createObjectURL(blob, {type: "text/plain"});
    element.download = filename;

    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}