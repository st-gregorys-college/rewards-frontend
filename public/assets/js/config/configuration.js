//!  ------------------------------------------------------------------------------------------
//!
//!  configuration.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

const DEV_DATABASE = "https://st-gregs-rewards-production-b8e0c.firebaseio.com/";
const API_URL = 'https://rewards.stgregs.nsw.edu.au/api/v1';
const USER_AUTH_LEVELS = ['staff', 'sysadmin', 'admin', 'yearco', 'studsvcs', 'student', 'disabled'];

let FIREBASE_CONFIG = {
    apiKey: "AIzaSyAWw_in9JRmkqYfIbyfuGoRZT6eAMx0r4k",
    authDomain: "st-gregs-rewards-production.firebaseapp.com",
    databaseURL: 'https://st-gregs-rewards-production.firebaseio.com',
    projectId: "st-gregs-rewards-production",
    storageBucket: "st-gregs-rewards-production.appspot.com",
    messagingSenderId: "444363101866",
    appId: "1:444363101866:web:5b26cb8a371e2b4398e2d3",
    measurementId: "G-000E8GS66L"
};

if (['localhost', '127.0.0.1'].includes(window.location.hostname)) {
    FIREBASE_CONFIG.databaseURL = DEV_DATABASE;
    console.log('%c LOCAL TESTING ENVIRONMENT ACTIVE!', 'color: orange; font-size: 16px;');
} else {
    console.log('%c This action has been logged!.', 'color: red; font-size: 16px;');
}

firebase.initializeApp(FIREBASE_CONFIG);
firebase.analytics();

async function enablePushNotifications() {
    if (!isMobile()) {
        await firebase.messaging().requestPermission();
        const token = await firebase.messaging().getToken();

        postRequest(`/user/token?originUser=${getUser()}&token=${token}`);
    }
}

firebase.messaging().onMessage(payload => {
    console.log(payload);

    writeToElement('exampleModalLongTitle', 'You Received Points!');
    writeToElement('modalText', `${payload.notification.body}`);
    showElement('modalOkayButton');
  
    clickElement('displayModalButton');
});

function isMobile() {
    return isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
}

function postRequest(path) {
    const uid = firebase.auth().currentUser.uid;
    const url = API_URL + path;

    axios({
        method: 'POST',
        url: url,
        headers: {
          Authorization: 'Bearer ' + uid
        }
    });
}

function setFooter() {
    const remoteConfig = firebase.remoteConfig();

    remoteConfig.settings = {
        minimumFetchIntervalMillis: 60000
    };

    remoteConfig.defaultConfig = ({
        'version': 'Developed By Cooper Beltrami & Robert Bisset © 2020. All Rights Reserved'
    });

    remoteConfig.fetchAndActivate().then(() => {
        const footer = document.getElementById('footer');

        footer.innerHTML = `
            <div class="footer truncate" style="color: white">${remoteConfig.getString('version')}</div>`;
    });
}