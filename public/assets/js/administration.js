//!  ------------------------------------------------------------------------------------------
//!
//!  administration.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


// Standard modals
const defaultStudentImportModal = new bootstrap.Modal(document.getElementById('default-student-import'));
const fullStudentImportModal = new bootstrap.Modal(document.getElementById('full-student-import'));
const positiveMeritsImportModal = new bootstrap.Modal(document.getElementById('positive-merits-import'));


// Loading modal
const showLoadingModal = document.getElementById('show-loading-modal');
const hideLoadingModal = document.getElementById('hide-loading-modal');


// Leave year
document.getElementById('leave-year-dropdown').innerHTML = `
	<option value="" hidden selected></option>
	<option value="${getYear()}">${getYear()}</option>
	<option value="${getYear() - 1}">${getYear() - 1}</option>
`;


/**
 * Checks the validation of all forms on the page and errors out the input
 * if a file does not exist when required.
 * If there is a file present it extracts the data from the file.
 */
(() => {
	'use strict'

	// Fetch all the forms we want to apply custom Bootstrap validation styles to
	const forms = document.querySelectorAll('.needs-validation');

	// Loop over them and prevent submission
	Array.prototype.slice.call(forms).forEach(form => {
		form.addEventListener('submit', event => {
			
			// Prevent page from reloading from form submit
			event.preventDefault();
			event.stopPropagation();

			// Input is valid, show modal 
			if (form.checkValidity()) {

				// Show default student import modal 
				if (form.getAttribute('import-type') === 'import-student-default') {
					defaultStudentImportModal.show();
				}

				// Show full student import modal
				if (form.getAttribute('import-type') === 'import-student-full') {
					fullStudentImportModal.show();
				}

				// Show positive merits import modal
				if (form.getAttribute('import-type') === 'import-positive-merits') {
					positiveMeritsImportModal.show();
				}
			}

			// Change the form validation state
			form.classList.add('was-validated');
		}, false);  
	});
})();


/**
 * Displays information about the last time Positive Merits were imported in to the system. Shows in the Import Positive Merits section.
 */
async function displayLastImport() {
	const log = await (
		await firebase.database().ref('/Logs/Imports/').limitToLast(1).once('value')
	).val();

	const { Staff, Time, LastMeritDate, LastIncidentNumber } = log[Object.keys(log)[0]];
	
	document.getElementById('last-import-date').innerText = `Last imported by ${formatStaffName(Staff)} - ${new Date(Time).toString().split(' GMT')[0]}. Most recent merit date: ${LastMeritDate}. Last incident number: ${LastIncidentNumber}.`;
}


/**
 * Gets the file contents from the input in text form
 * 
 * @param {HTMLElement} form Form from which the input resides
 * @returns {Object} Unparsed file contents and form which the input resides
 */
async function getFileData(form) {
    const file = form.querySelectorAll('INPUT')[0].files[0];
    const { data: contents } = Papa.parse(await file.text());

	return contents;
}


/**
 * Validates that the headers of the imported CSV are
 * matched up with the array of temp headers provided
 * 
 * @param {Array} headers Headers from the CSV file
 * @param {Array} testHeaders Test headers which wil test headers
 * @param {HTMLElement} form Form from which the file input resides
 */
function validateHeaders(headers, testHeaders, form) {

	// Show error and clear input
	function showInputError(error) {
		form.querySelectorAll('.invalid-feedback')[0].innerText = error;
		form.querySelectorAll('INPUT')[0].value = null; 
	}

	// Not the normal number of headings
	if (headers.length !== testHeaders.length) {
		showInputError('Invalid file headings format present. Not the correct number of headers.');
		return false;
	}

	// Headings are in the wrong order or are incorrectly named
	// suggesting that the file contents is not correct
	for (i = 0; i < testHeaders.length; i++) {
		if (headers[i] !== testHeaders[i]) {
			showInputError('Invalid file headings format present. Possible header mismatch or incorrect file contents.');
			return false;
		};
	}

	return true;
}


/**
 * Returns and object which contains the default database keys and
 * values to generate a new student
 * 
 * @param {Object} student Contains the student full name, student number,
 * yeargroup and homeroom.
 * @returns {Object} New student template
 */
function createNewStudentTemplate(student) {
	return {
		YearGroup: student.YearGroup,
		HomeRoom: student.HomeRoom,
		Name: student.Name,
		StudentNumber: student.StudentNumber,
		House: student.House.toUpperCase(),
		Points: 0,
		TotalPoints: 0,
		MeritPoints: 0,
		TotalAwards: 0,
		LastGreenStamp: 'N/A'
	};
}


/**
 * Imports student data from a CSV file as follows:
 * - Students who are not in the CSV file will be archived.
 * - Students who are not in the database will be added as a new student.
 * - All other students will have their data updated with that in the file.
 */
async function fullStudentImport() {
	const form = document.getElementById('student-import-form');
	const leaveYear = document.getElementById('leave-year-dropdown');
	const testHeaders = ['Year', 'Home Room', 'First Name', 'Surname', 'Student ID', 'House'];

	if (leaveYear.value === "") return;

	const data = await getFileData(form);

	if (!validateHeaders(data[0], testHeaders, form)) {
		leaveYear.value = null;
		return fullStudentImportModal.hide();
	}

	// Hide modal and show loading modal
	fullStudentImportModal.hide();
	showLoadingModal.click();

	const currentStudents = await firebase.database().ref('/Users/').once('value');
	
	let tempStudents = {};
	let tempNewStudents = {};
	let tempArchiveStudents = {};

	// Create object with students from file
	// Starts at 1 and is -1 length to negate headers
	for	(i = 1; i < data.length - 1; i++) {
		const student = {
			YearGroup: data[i][0],
			HomeRoom: data[i][1],
			Name: `${data[i][2]} ${data[i][3].toUpperCase()}`,
			StudentNumber: data[i][4],
			House: data[i][5].toUpperCase()
		}

		if (!currentStudents.val()[student.StudentNumber]) {

			// New student, create new db entry
			tempNewStudents[student.StudentNumber] = createNewStudentTemplate(student);
		} else {

			// Student already exists, only needs updating
			tempStudents[student.StudentNumber] = currentStudents.val()[student.StudentNumber];
			tempStudents[student.StudentNumber].YearGroup = student.YearGroup;
			tempStudents[student.StudentNumber].Name = student.Name;
			tempStudents[student.StudentNumber].HomeRoom = student.HomeRoom;
			tempStudents[student.StudentNumber].House = student.House;
		}
	}

	// Get list of student to be archived
	currentStudents.forEach(student => {
		if (!tempStudents[student.key]) {
			tempArchiveStudents[student.key] = student.val()
			tempArchiveStudents[student.key].Left = leaveYear.value;
		}
	});

	// Remove their user profile in /Users/
	const archiveStudentIDs = Object.keys(tempArchiveStudents);

	// Update existing users
	await firebase.database().ref('/Users/').update(tempStudents);

	// Add new users
	await firebase.database().ref('/Users/').update(tempNewStudents);

	archiveStudentIDs.forEach(studentID => {
		firebase.database().ref(`/Users/${studentID}/`).set({});
	});

	// Add archived users to /Archive/
	await firebase.database().ref('/Archive/').update(tempArchiveStudents);

	await createAuditLog('Full student import', 'success');

	// Clear everything ready for a new import 
	form.querySelectorAll('.file-input')[0].value = null;
	form.classList.remove('was-validated');
	leaveYear.value = null;

	hideLoadingModal.click();
	showToast('Import Completed Successfully', 'Full student import completed successfully!');
}


/**
 * Imports student data from a CSV file. All student data
 * is updated with the data within the file. New students are
 * also added in this process. No students are archived in this mode.
 */
async function defaultStudentImport() {
	const form = document.getElementById('student-import-form');
	const testHeaders = ['Year', 'Home Room', 'First Name', 'Surname', 'Student ID', 'House'];

	const data = await getFileData(form);

	if (!validateHeaders(data[0], testHeaders, form)) {
		return defaultStudentImportModal.hide();
	}

	// Hide modal and show loading modal
	defaultStudentImportModal.hide();
	showLoadingModal.click();

	const currentStudents = await firebase.database().ref('/Users/').once('value');
	
	let tempStudents = {};
	let tempNewStudents = {};

	// Create object with students from file
	// Starts at 1 and is -1 length to negate headers
	for	(let i = 1; i < data.length - 1; i++) {
		const student = {
			YearGroup: data[i][0],
			HomeRoom: data[i][1],
			Name: `${data[i][2]} ${data[i][3].toUpperCase()}`,
			StudentNumber: data[i][4],
			House: data[i][5].toUpperCase()
		}

		if (!currentStudents.val()[student.StudentNumber]) {

			// New student, create new db entry
			tempNewStudents[student.StudentNumber] = createNewStudentTemplate(student);
		} else {

			// Student already exists, only needs updating
			tempStudents[student.StudentNumber] = currentStudents.val()[student.StudentNumber];
			tempStudents[student.StudentNumber].YearGroup = student.YearGroup;
			tempStudents[student.StudentNumber].Name = student.Name;
			tempStudents[student.StudentNumber].HomeRoom = student.HomeRoom;
			tempStudents[student.StudentNumber].House = student.House;
		}
	}

	// Update new and existing users
	await firebase.database().ref('/Users/').update({
		...tempStudents,
		...tempNewStudents
	});


	await createAuditLog('Default student import', 'success');

	// Clear everything ready for a new import 
	form.querySelectorAll('.file-input')[0].value = null;
	form.classList.remove('was-validated');

	hideLoadingModal.click();
	showToast('Import Completed Successfully', 'Default student import completed successfully.');
}


/**
 * Import positive merits from a CSV file
 */
async function positiveMeritsImport() {
	const form = document.getElementById('positive-merits-import-form');
	const testHeader = ['Student Id', 'Confidential', 'Date Created', 'Date of Incident', 'Day', 'Incident', 'Student Was', 'Incident Time', 'Period', 'Subject', 'Category', 'Type', 'Sub Type', 'Incident Records Description', 'Incident Record Details', 'Incident Record Detail Options', 'Follow Up Action Comment', 'Follow Up Actions', 'Follow Up Action Status', 'Staff Member', 'Student Surname', 'Student First Name', 'Student Preferred Name', 'DOB', 'Years', 'Months','Historical School Year', 'Current School Year', 'House','Historical Roll Class', 'Current Roll Class', 'Location', 'Attachments', 'Link to Activity', 'Detail: Agile Domain'];

	const data = await getFileData(form);

	let successfulPositiveMerits = 0

	if (!validateHeaders(data[0], testHeader, form)) {
		return positiveMeritsImportModal.hide();
	}

	// Get the last incident number
	// const log = await (
	// 	await firebase.database().ref('/Logs/Imports/').limitToLast(1).once('value')
	// ).val();
	// const { LastIncidentNumber } = log[Object.keys(log)[0]];

	const emailStudent = document.getElementById('email-student-dropdown').value;

	// Hide modal and show loading modal
	positiveMeritsImportModal.hide();
	showLoadingModal.click();

	const posVal = await getPositiveMeritValue();
	const pointMods = await getPointMod();

	// Sort rows by Date of Incident (column 3, d/mm/yyyy or dd/mm/yyyy) ascending,
	// so the CSV no longer needs to be manually sorted before importing.
	const rows = data.slice(1, data.length - 1);
	rows.sort((a, b) => {
		const [dayA, monthA, yearA] = a[3].split('/');
		const [dayB, monthB, yearB] = b[3].split('/');
		const dateA = new Date(`${yearA}-${monthA.padStart(2, '0')}-${dayA.padStart(2, '0')}`);
		const dateB = new Date(`${yearB}-${monthB.padStart(2, '0')}-${dayB.padStart(2, '0')}`);
		return dateA - dateB;
	});
	data.splice(1, data.length - 2, ...rows);

	let mostRecentDate = null;      // epoch timestamp
	let mostRecentDateStr = null;   // always formatted dd/mm/yyyy

	for (let i = 1; i < data.length - 1; i++) {
		// We had to store and check the last incident number to avoid duplicates.
		const IncidentNumber = data[i][5]

		// Skip the record if someone logs one for a junior student.
		if (data[i][27] < 7 || data[i][27] === 'K' ) {
			continue
		}

		const staffID = (
			data[i][19].split(', ')[1][0] + data[i][19].split(' ')[0]
		)
		.replace(',', '')
		.replace("'", '')
		.replace('-', '')
		.toLowerCase();

		// Change date to an epoch date, always formatted dd/mm/yyyy
		const [day, month, year] = data[i][3].split('/');
		const paddedDay = day.padStart(2, '0');
		const paddedMonth = month.padStart(2, '0');
		const dateReceived = new Date(`${year}-${paddedMonth}-${paddedDay}`).getTime();

		if (mostRecentDate === null || dateReceived > mostRecentDate) {
			mostRecentDate = dateReceived;
			mostRecentDateStr = `${paddedDay}/${paddedMonth}/${year}`;
		}

		const pointMod = pointMods[data[i][30].split('HR')[0]];

		const log = {
			Reason: "Positive Merit",
			Comment: data[i][13],
			Subject: data[i][9],
			Time: dateReceived,
			Points: posVal * pointMod,
			Staff: staffID,
			Student: data[i][21] + ' ' + data[i][20].toUpperCase(),
			StudentNumber: data[i][0],
			Email: emailStudent === 'No' ? false : true,
			Agility: data[i][15] || "",
			IncidentNumber: IncidentNumber,
		}

		try {
			await updatePoints(posVal * pointMod, data[i][0], 'positiveMerit');
			await firebase.database().ref(`/Logs/Students/${data[i][0]}`).push(log);
			await firebase.database().ref(`/Logs/PositiveMerits/${staffID}`).push(log);
		} catch (error) {
			console.log(error.message, log);

			createAuditLog(`${log.Student} (${log.StudentNumber}) did not import successfully`, 'success');
			showToast('Import Error', `${log.Student} (${log.StudentNumber}) did not import successfully. A log was left in the console`);
			
			return;
		}
		// Calculate percentage
		const percentage = calculatePercentage(data.length - 2, i).toString() + '%';
		document.getElementsByClassName('loading-text')[0].innerText = percentage;

		successfulPositiveMerits++
	}


	await firebase.database().ref(`/Logs/Imports/`).push({
		NumberOfMerits: data.length - 2,
		PositiveMeritWorth: posVal,
		Staff: getUser(),
		Time: getTime(),
		Type: "POSITIVEMERITS",
		LastMeritDate: mostRecentDateStr,
		//LastIncidentNumber: LastIncidentNumber, // Don't know how to handle the fact that incident numbers are not unique to each merit, but to the group that they get put in under.
	});

	document.getElementById("last-import-date").innerText = `Last imported by ${formatStaffName(getUser())} - ${new Date(getTime()).toString().split(' GMT')[0]}. Most recent merit date - ${mostRecentDateStr}.`; // Last incident number: ${LastIncidentNumber}`;

	await createAuditLog('Positive merits imported', 'success');

	// Clear everything ready for a new import 
	form.querySelectorAll('.file-input')[0].value = null;
	form.classList.remove('was-validated');

	hideLoadingModal.click();
	showToast('Import Completed Successfully', `${successfulPositiveMerits} / ${data.length - 2} positive merits imported successfully.`);
}


/**
 * Get the positive merit multiplier
 * 
 * @returns Positive merit multiplyer
 */
async function getPositiveMeritValue() {
	return await (
		await firebase.database().ref('/Items/PositiveMerit/Value').once('value')
	).val();
}


/**
 * Returns a specified number of logs
 * 
 * @param {Number} num Number of logs to be retrieved
 * @returns {Object} Audit logs
 */
async function getAuditLogs(num) {
	return await (
		await firebase.database().ref('/Logs/Audit/').limitToLast(num || 250).once('value')
	).val();
}


/**
 * Retreives and displays audit logs
 */
async function displayAuditLogs() {
	const logs = await getAuditLogs();
	const auditLogs = document.getElementById('audit-logs');

	Object.keys(logs).forEach(key => {
		const { Time, Type, Username, Action, UserID } = logs[key];

		auditLogs.innerHTML = `
			<div class="log-item" id="${key}">
				<strong>[ ${new Date(Time).toString().split('GMT')[0]} ]</strong> 
				<span class="log-type type-${Type}">${Type.toUpperCase()} <span>| ${Username[0].toUpperCase() + Username.substring(1)} (${UserID})</span></span> 
				${Action}
			</div>
			`.trim()
		+ auditLogs.innerHTML;
	});
}


/**
 * Export selected data from dropdown
 */
function exportCSV() {
    const dropdown = document.getElementById('exportDropdown');

    if (dropdown.value === 'merits') { 
        exportAllMerits();

    } else if (dropdown.value === 'currentmerits') {
		exportCurrentYearMerits();

	} else if (dropdown.value === 'positivemerits') {
		exportPositiveMerits();

	} else if (dropdown.value === 'studentlogs') {
        exportStudentLogs();

    } else if (dropdown.value === 'stafflogs') {
        exportStaffLogs();
        
    } else if (dropdown.value === 'students') {
        exportStudents();
        
    } else if (dropdown.value === 'auditlogs') {
        exportAuditLogs();
        
    } else if (dropdown.value === 'archivestudents') {
		exportArchivedStudents();

	} 
}


/**
 * Export a CSV containing a list of archived students
 */
async function exportArchivedStudents() {
	const users = await (
        await firebase.database().ref('/Archive/').once('value')
    ).val();

    exportToCSV(users, 'archived_students_export.csv');
}


/**
 * Export a CSV containing a list of audit logs
 */
async function exportAuditLogs() {
	const logs = await (
        await firebase.database().ref('/Logs/Audit/').once('value')
    ).val();

    exportToCSV(logs, 'audit_logs_export.csv');
}


/**
 * Export a CSV containing a list of students
 */
async function exportStudents() {
	const users = await (
        await firebase.database().ref('/Users/').once('value')
    ).val();

    exportToCSV(users, 'student_export.csv');
}


/**
 * Export a CSV containing a list of staff logs
 */
async function exportStaffLogs() {
    const users = await (
        await firebase.database().ref('/Logs/Staff/').once('value')
    ).val();

    const array = {};

    for (user in users) {
        const keys = Object.keys(users[user]);
    
        keys.forEach(key => {
            array[key] = users[user][key];
        });
    }

    exportToCSV(array, 'staff_logs_export.csv');
}


/**
 * Export a CSV containing a list of student logs
 */
async function exportStudentLogs() {
    const users = await (
        await firebase.database().ref('/Logs/Students/').once('value')
    ).val();

	const array = {};

    for (user in users) {
        const keys = Object.keys(users[user]);
    
        keys.forEach(key => {
            array[key] = users[user][key];
        });
    }

    exportToCSV(array, 'student_log_export.csv');
}


/**
 * Export a CSV containing a list of student merits
 */
async function exportAllMerits() {
    const users = await (
        await firebase.database().ref('/Logs/Merits/').once('value')
    ).val();

    const array = {};
        
    for (user in users) {
        const keys = Object.keys(users[user]);
    
        keys.forEach(key => {
            array[key] = users[user][key];
        });
    }

    exportToCSV(array, 'merits_export.csv');
}


/**
 * Export a CSV containing a list of positive merits given by staff
 */
async function exportPositiveMerits() {
    const users = await (
        await firebase.database().ref('/Logs/PositiveMerits/').once('value')
    ).val();

    const array = {};
        
    for (user in users) {
        const keys = Object.keys(users[user]);
    
        keys.forEach(key => {
            array[key] = users[user][key];
        });
    }

	exportToCSV(array, 'positive_merits_export.csv');
}


/**
 * Export student merits for the current year
 */
async function exportCurrentYearMerits() {
    const users = await (
        await firebase.database().ref(`/Logs/Merits/${getYear()}/`).once('value')
    ).val();

    const array = {};
        
    for (user in users) {
        const keys = Object.keys(users[user]);
    
        keys.forEach(key => {
            array[key] = users[user][key];
        });
    }
	
    exportToCSV(array, 'merits_export.csv');
}
