//!  ------------------------------------------------------------------------------------------
//!
//!  firebase-configuration.js
//!  St Gregory's College Rewards Web Application
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020 Cooper Beltrami & Robert Bisset All Rights Reserved.
//!
//!  This code is licenced between Cooper Beltrami, Robert Bisset and St Gregory's College
//!
//!  ------------------------------------------------------------------------------------------

var firebaseConfig = {
    apiKey: "AIzaSyAWw_in9JRmkqYfIbyfuGoRZT6eAMx0r4k",
    authDomain: "st-gregs-rewards-production.firebaseapp.com",
    databaseURL: "https://st-gregs-rewards-production.firebaseio.com",
    projectId: "st-gregs-rewards-production",
    storageBucket: "st-gregs-rewards-production.appspot.com",
    messagingSenderId: "444363101866",
    appId: "1:444363101866:web:5b26cb8a371e2b4398e2d3",
    measurementId: "G-000E8GS66L"
}

firebase.initializeApp(firebaseConfig)

// Enable Firebase Analytical Services
firebase.analytics()

// Initialise Firebase SDK Services
const database = firebase.database()
const storage = firebase.storage()
const performance = firebase.performance()
const remoteConfig = firebase.remoteConfig()

// Initialise cloud messaging seperately
// Mobile devices do not have this capability and will error out
try {
  const messaging = firebase.messaging()
} catch {
  console.log('Cloud Messaging is not supported on this device.')
}

// Setup Firebase Remote Config
remoteConfig.settings = {
  minimumFetchIntervalMillis: 60000,
}

// Setup default parameter values
remoteConfig.defaultConfig = ({
  'version': ''
})

remoteConfig.fetchAndActivate().then(() => {
  console.log('Remote Config Enabled')

  var appVersion = remoteConfig.getString('version')
  console.log('App Version', appVersion)

  if (document.title == 'St Greg\'s Rewards - Dashboard') {
    document.getElementById('footer').innerHTML = `<span>Version ${appVersion}. Developed by <span title="Part-Time Student">Cooper Beltrami</span> and <span title="The Boss">Robert Bisset</span>.</span>`
  }
}).catch((error) => {
  console.log('Remote Config Failed to Initialise')
  console.log('Error: ', error)
})

// Initialise EmailJS
emailjs.init("user_1JzAnECVhUiYt2jxnIEun")