//!  ------------------------------------------------------------------------------------------
//!
//!  modal.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function writeToModal(modalData) {
    var Points = modalData.Points.toString();
    var Wording = (Points == '1') ? ' point has' : 'points have';
    var modalTextContent = '';

    modalTextContent = `<b>${Points}</b> ${Wording} been added to <b>${modalData.Student} (${modalData.StudentNumber})</b> in <b>Year ${modalData.YearGroup}</b>.`;

    writeToElement('modalText', modalTextContent);

    clickElement('displayModalButton');
}