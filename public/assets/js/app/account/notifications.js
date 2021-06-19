//!  ------------------------------------------------------------------------------------------
//!
//!  /app/account/notifications.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


async function loadNotificationInformation() {
    const account = document.querySelector('#account');
    const inboxSwitch = document.querySelector('#inboxSwitch');
    const announcementSwitch = document.querySelector('#announcementSwitch');
    const milestoneSwitch = document.querySelector('#milestoneSwitch');
    const alertSwitch = document.querySelector('#alertSwitch');

    const { Inbox, Announcements, Milestones, Alerts } = await (
        await firebase.database().ref(`/Settings/${getUser()}/Notifications`).once('value')
    ).val();

    if (Inbox === false) toggleSwitch(inboxSwitch);
    if (Announcements === false) toggleSwitch(announcementSwitch);
    if (Milestones === false) toggleSwitch(milestoneSwitch);
    if (Alerts === false) toggleSwitch(alertSwitch);

    account.innerText = firebase.auth().currentUser.email;
}


document.querySelector('#inboxSwitch').onclick = e => {
    toggleSwitch(e.target);

    const checked = e.target.getAttribute('checked');

    firebase.database().ref(`/Settings/${getUser()}/Notifications/`).update({
        Inbox: checked ? true : false
    });

    showToast(
        'Notifications',
        `You will now ${checked ? 'start' : 'stop'} receiving notifications when you have new messages in your inbox`
    );
}


document.querySelector('#announcementSwitch').onclick = e => {
    toggleSwitch(e.target);

    const checked = e.target.getAttribute('checked');

    firebase.database().ref(`/Settings/${getUser()}/Notifications/`).update({
        Announcements: checked ? true : false
    });

    showToast(
        'Notifications',
        `You will now ${checked ? 'start' : 'stop'} receiving notifcation for platform announcements`
    );
}


document.querySelector('#milestoneSwitch').onclick = e => {
    toggleSwitch(e.target);

    const checked = e.target.getAttribute('checked');

    firebase.database().ref(`/Settings/${getUser()}/Notifications/`).update({
        Milestones: checked ? true : false
    });

    showToast(
        'Notifications',
        `You will now ${checked ? 'start' : 'stop'} receiving notifications when you reach a new milestone`
    );
}


document.querySelector('#alertSwitch').onclick = e => {
    toggleSwitch(e.target);

    const checked = e.target.getAttribute('checked');

    firebase.database().ref(`/Settings/${getUser()}/Notifications/`).update({
        Alerts: checked ? true : false
    });

    showToast(
        'Notifications',
        `You will now ${checked ? 'start' : 'stop'} receiving notifications for security and other important alerts regarding your account`
    );
}