importScripts('https://www.gstatic.com/firebasejs/7.9.3/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/7.9.3/firebase-messaging.js');


  // Initialise Firebase
  var config = {
    apiKey: "AIzaSyA8d0asqOLpxgubqNx4lwZ6-uxJJNZX8eU",
    authDomain: "gregscoin-wellbeing.firebaseapp.com",
    databaseURL: "https://gregscoin-wellbeing.firebaseio.com",
    projectId: "gregscoin-wellbeing",
    storageBucket: "gregscoin-wellbeing.appspot.com",
    messagingSenderId: "49422817302",
    appId: "1:49422817302:web:3c828a511ddbc391e6fd37"
  };

  firebase.initializeApp(config);

  const messaging = firebase.messaging();

  messaging.setBackgroundMessageHandler(function(payload) {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);
    // Customize notification here
    const notificationTitle = 'Background Message Title';
    const notificationOptions = {
      body: 'Background Message body.',
      icon: '/firebase-logo.png'
    };
  
    return self.registration.showNotification(notificationTitle,
      notificationOptions);
  });
  