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
const defaultStudentImportModal = new bootstrap.Modal(
	document.querySelector('#default-student-import')
);

const fullStudentImportModal = new bootstrap.Modal(
	document.querySelector('#full-student-import')
);

const positiveMeritsImportModal = new bootstrap.Modal(
	document.querySelector('#positive-merits-import')
);


// Loading modal
const showLoadingModal = document.querySelector('#show-loading-modal');
const hideLoadingModal = document.querySelector('#hide-loading-modal');


// Leave year
document.getElementById('leave-year-dropdown').innerHTML = `
	<option value="" hidden selected></option>
	<option value="${getYear() - 1}">${getYear() - 1}</option>
	<option value="${getYear()}">${getYear()}</option>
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
// TODO: This will be changed with new interface
async function displayLastImport() {
	const log = await (
		await firebase.database().ref('/Logs/Imports/').limitToLast(1).once('value')
	).val();

	const { Staff, Time, LastMeritDate } = log[Object.keys(log)[0]];
	
	document.getElementById('last-import-date').innerText = `
		Last imported by ${formatStaffName(Staff)} - ${new Date(Time).toString().split(' GMT')[0]}. Most recent merit date: ${LastMeritDate}
	`;
}


/**
 * Gets the file contents from the input in text form
 * 
 * @param {HTMLElement} form Form from which the input resides
 * @returns {Object} Unparsed file contents and form which the input resides
 */
async function getFileData(form) {
    const input = form.querySelector('input');
	const file = input.files[0];

    const { data } = Papa.parse(
		await file.text()
	);

	return data;
}


/**
 * Validates that the headers of the imported CSV are
 * matched up with the array of temp headers provided
 * 
 * @param {Array} headers Headers from the CSV file
 * @param {Array} testHeaders Test headers which wil test headers
 * @param {HTMLElement} form Form from which the file input resides
 */
function validateHeaders(data) {
	const { headers, template, form } = data;

	// Show error and clear input
	function showInputError(error) {
		const label = form.querySelector('.invalid-feedback');
		const input = form.querySelector('input');

		label.innerText = error;
		input.value = null; 
	}

	// Not the normal number of headings
	const numberOfHeaders = headers.length;
	const numberOfTemplateHeader = template.length;

	if (numberOfHeaders !== numberOfTemplateHeader) {
		showInputError(
			'Invalid file headings format present. Not the correct number of headers.'
		);
		
		return false;
	}

	// Headings are in the wrong order or are incorrectly named
	// suggesting that the file contents is not correct
	for (i = 0; i < template.length; i++) {
		if (headers[i] !== template[i]) {
			showInputError(
				'Invalid file headings format present. Possible header mismatch or incorrect file contents.'
			);
			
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
 * yeargroup and homeroom
 * @returns {Object} New student template
 */
function createNewStudentTemplate(student) {
	const {
		YearGroup,
		HomeRoom,
		House,
		Name,
		StudentNumber
	} = student;

	return {
		YearGroup: YearGroup,
		HomeRoom: HomeRoom,
		Name: Name,
		StudentNumber: StudentNumber,
		House: House.toUpperCase(),
		Points: 0,
		TotalPoints: 0,
		MeritPoints: 0,
		TotalAwards: 0,
	};
}


/**
 * Imports student data from a CSV file as follows:
 * - Students who are not in the file will be archived
 * - Students who are not in the database will be added as a new student
 * - All other students will have their data updated with that in the file
 */
async function fullStudentImport() {
	const form = document.querySelector('#student-import-form');
	const leaveYear = document.querySelector('#leave-year-dropdown');
	
	const templateHeaders = [
		'Year',
		'Home Room',
		'First Name',
		'Surname',
		'Student ID',
		'House'
	];

	if (leaveYear.value === "") return;

	const data = await getFileData(form);
	const headers = data[0];

	const valid = validateHeaders({
		headers: headers,
		template: templateHeaders,
		form: form
	});

	if (!valid) {
		leaveYear.value = null;
		fullStudentImportModal.hide();

		return 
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
		
		const {
			StudentNumber,
			YearGroup,
			Name,
			HomeRoom,
			House
		} = student;

		if (!currentStudents.val()[StudentNumber]) {

			// New student, create new db entry
			const studentTemplate = createNewStudentTemplate(student);

			tempNewStudents[StudentNumber] = studentTemplate;
		} else {

			// Student already exists, only needs updating
			tempStudents[StudentNumber] = currentStudents.val()[StudentNumber];
			tempStudents[StudentNumber].YearGroup = YearGroup;
			tempStudents[StudentNumber].Name = Name;
			tempStudents[StudentNumber].HomeRoom = HomeRoom;
			tempStudents[StudentNumber].House = House;
		}
	}

	// Get list of student to be archived
	currentStudents.forEach(student => {
		const studentId = student.key;

		if (!tempStudents[studentId]) {
			tempArchiveStudents[studentId] = student.val();
			tempArchiveStudents[studentId].Left = leaveYear.value;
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
	const fileInput = form.querySelector('.file-input')
	
	fileInput.value = null;
	leaveYear.value = null;
	form.classList.remove('was-validated');

	hideLoadingModal.click();

	showToast('Import Completed Successfully', 'Full student import completed successfully!');
}


/**
 * Imports student data from a CSV file. All student data
 * is updated with the data within the file. New students are
 * also added in this process.
 */
async function defaultStudentImport() {
	const form = document.querySelector('#student-import-form');
	
	const templateHeaders = [
		'Year',
		'Home Room',
		'First Name',
		'Surname',
		'Student ID',
		'House'
	];

	const data = await getFileData(form);
	const headers = data[0];

	const valid = validateHeaders({
		headers: headers,
		template: templateHeaders,
		form: form
	})

	if (!valid) {
		defaultStudentImportModal.hide();

		return;
	}

	// Hide modal and show loading modal
	defaultStudentImportModal.hide();
	showLoadingModal.click();

	const currentStudents = await firebase.database().ref('/Users/').once('value');
	
	let tempStudents = {};
	let tempNewStudents = {};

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

		const {
			StudentNumber,
			YearGroup,
			Name,
			HomeRoom,
			House
		} = student;

		if (!currentStudents.val()[StudentNumber]) {

			// New student, create new db entry
			const studentTemplate = createNewStudentTemplate(student);

			tempNewStudents[StudentNumber] = studentTemplate;
		} else {

			// Student already exists, only needs updating
			tempStudents[StudentNumber] = currentStudents.val()[StudentNumber];
			tempStudents[StudentNumber].YearGroup = YearGroup;
			tempStudents[StudentNumber].Name = Name;
			tempStudents[StudentNumber].HomeRoom = HomeRoom;
			tempStudents[StudentNumber].House = House;
		}
	}

	// Update existing users
	await firebase.database().ref('/Users/').update(tempStudents);

	// Add new users
	await firebase.database().ref('/Users/').update(tempNewStudents);

	await createAuditLog('Default student import', 'success');

	// Clear everything ready for a new import 
	const fileInput = form.querySelector('.file-input');
	
	fileInput.value = null;
	form.classList.remove('was-validated');

	hideLoadingModal.click();
	
	showToast(
		'Import Completed Successfully',
		'Default student import completed successfully.'
	);
}


/**
 * Import positive merits from a CSV file
 */
async function positiveMeritsImport() {
	const form = document.querySelector('#positive-merits-import-form');
	
	const templateHeaders = [
		'Student Id',
		'Confidential',
		'Date Created',
		'Date of Incident',
		'Day',
		'Incident',
		'Student Was',
		'Incident Time',
		'Period',
		'Subject',
		'Category',
		'Type',
		'Sub Type',
		'Incident Records Description',
		'Incident Record Details',
		'Incident Record Detail Options',
		'Follow Up Action Comment',
		'Follow Up Actions',
		'Teacher',
		'Student Surname',
		'Student First Name',
		'DOB',
		'Years',
		'Months',
		'School Year',
		'House',
		'Roll Class',
		'Location',
		'Agile Domain'
	];

	const data = await getFileData(form);
	const headers = data[0];

	let successfulPositiveMerits = 0;

	const valid = validateHeaders({
		headers: headers,
		template: templateHeaders,
		form: form
	})

	if (!valid) {
		positiveMeritsImportModal.hide();

		return;
	}

	const emailDropdown = document.querySelector('#email-student-dropdown');
	const emailStudent = emailDropdown.value;

	if (!emailStudent) return;

	// Hide modal and show loading modal
	positiveMeritsImportModal.hide();
	showLoadingModal.click();

	const posVal = await getPositiveMeritValue();
	const pointMods = await getPointMod();

	for (i = 1; i < data.length - 1; i++) {
		const staffId = (
			data[i][18].split(', ')[1][0] + data[i][18].split(' ')[0]
		)
		.replace(',', '')
		.replace("'", '')
		.replace('-', '')
		.toLowerCase();

		const pointMod = pointMods[data[i][26].split('HR')[0]];

		const log = {
			Reason: "Positive Merit",
			Comment: data[i][13],
			Subject: data[i][9],
			Time: getTime(),
			Points: posVal * pointMod,
			Staff: staffId,
			Student: data[i][20] + ' ' + data[i][19].toUpperCase(),
			StudentNumber: data[i][0],
			Email: emailStudent === 'No' ? false : true,
			Agility: data[i][15] || ''
		}

		try {
			await updatePoints(posVal * pointMod, data[i][0]);
			await firebase.database().ref(`/Logs/Students/${data[i][0]}`).push(log);
			await firebase.database().ref(`/Logs/PositiveMerits/${staffId}`).push(log);
		} catch (error) {
			const { StudentNumber, Student } = log;

			console.log('-------------------------------------------------');
			console.log('Log :>> ', log);
			console.log('Error :>> ', error.message);
			console.log('-------------------------------------------------');

			createAuditLog(
				`${Student} (${StudentNumber}) did not import successfully`,
				'success'
			);
			
			showToast(
				'Import Error', 
				`${Student} (${StudentNumber}) did not import successfully. A log was left in the console.`
			);
			
			return;
		}

		// - 2 because there is a blank line and the headers
		const numberOfMerits = data.length - 2;

		// Calculate percentage
		const percentNum = calculatePercentage(numberOfMerits, i);
		const percentFormatted = percentNum.toString() + '%';

		document.getElementsByClassName('loading-text')[0].innerText = percentFormatted;

		successfulPositiveMerits++;
	}


	await firebase.database().ref(`/Logs/Imports/`).push({
		NumberOfMerits: numberOfMerits,
		PositiveMeritWorth: posVal,
		Staff: getUser(),
		Time: getTime(),
		Type: "POSITIVEMERITS",
		LastMeritDate: data[1][2],
	});

	await displayLastImport();
	await createAuditLog('Positive merits imported', 'success');

	// Clear everything ready for a new import
	const fileInput = form.querySelector('.file-input')
	
	fileInput.value = null;
	form.classList.remove('was-validated');

	hideLoadingModal.click();

	showToast(
		'Import Completed Successfully',
		`${successfulPositiveMerits} / ${numberOfMerits} positive merits imported successfully.`
	);
}


/**
 * Get the positive merit multiplier
 * 
 * @returns Positive merit multiplier
 */
async function getPositiveMeritValue() {
	const positiveMeritValue = await (
		await firebase.database().ref('/Items/PositiveMerit/Value').once('value')
	).val();

	return positiveMeritValue;
}


/**
 * Returns a specified number of logs
 * 
 * @param {Number} num Number of logs to be retrieved
 * @returns {Object} Audit logs
 */
async function getAuditLogs(num) {
	const auditLogs = await (
		await firebase.database().ref('/Logs/Audit/').limitToLast(num || 250).once('value')
	).val();

	return auditLogs;
}


/**
 * Retrieves and displays audit logs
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
    const dropdown = document.querySelector('#exportDropdown');
	const importType = dropdown.value;

    if (importType === 'merits') { 
        exportAllMerits();

    } else if (importType === 'currentmerits') {
		exportCurrentYearMerits();

	} else if (importType === 'positivemerits') {
		exportPositiveMerits();

	} else if (importType === 'studentlogs') {
        exportStudentLogs();

    } else if (importType === 'stafflogs') {
        exportStaffLogs();
        
    } else if (importType === 'students') {
        exportStudents();
        
    } else if (importType === 'auditlogs') {
        exportAuditLogs();
        
    } else if (importType === 'archivestudents') {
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

    exportToCSV({
		content: users,
		filename: 'archived_students_export.csv'
	});
}


/**
 * Export a CSV containing a list of audit logs
 */
async function exportAuditLogs() {
	const logs = await (
        await firebase.database().ref('/Logs/Audit/').once('value')
    ).val();

    exportToCSV({
		content: logs,
		filename: 'audit_logs_export.csv'
	});
}


/**
 * Export a CSV containing a list of students
 */
async function exportStudents() {
	const users = await (
        await firebase.database().ref('/Users/').once('value')
    ).val();

    exportToCSV({
		content: users,
		filename: 'student_export.csv'
	});
}


/**
 * Export a CSV containing a list of staff logs
 */
async function exportStaffLogs() {
    const users = await (
        await firebase.database().ref('/Logs/Staff/').once('value')
    ).val();

    const logs = {};

    for (userId in users) {
		const user = users[userId];
        const keys = Object.keys(user);
    
        keys.forEach(key => {
            logs[key] = user[key];
        });
    }

    exportToCSV({
		content: logs,
		filename: 'staff_logs_export.csv'
	});
}


/**
 * Export a CSV containing a list of student logs
 */
async function exportStudentLogs() {
    const users = await (
        await firebase.database().ref('/Logs/Students/').once('value')
    ).val();

	const students = {};

    for (studentId in users) {
		const student = users[studentId];
        const keys = Object.keys(student);
    
        keys.forEach(key => {
            students[key] = student[key];
        });
    }

    exportToCSV({
		content: students,
		filename: 'student_log_export.csv'
	});
}


/**
 * Export a CSV containing a list of student merits
 */
async function exportAllMerits() {
    const users = await (
        await firebase.database().ref('/Logs/Merits/').once('value')
    ).val();

    const merits = {};
        
    for (userId in users) {
		const user = users[userId];
        const keys = Object.keys(user);
    
        keys.forEach(key => {
            merits[key] = user[key];
        });
    }

    exportToCSV({
		content: merits,
		filename: 'merits_export.csv'
	});
}


/**
 * Export a CSV containing a list of positive merits given by staff
 */
async function exportPositiveMerits() {
    const users = await (
        await firebase.database().ref('/Logs/PositiveMerits/').once('value')
    ).val();

    const merits = {};
        
    for (userId in users) {
		const user = users[userId];
        const keys = Object.keys(user);
    
        keys.forEach(key => {
            merits[key] = user[key];
        });
    }

	exportToCSV({
		content: merits,
		filename: 'positive_merits_export.csv'
	});
}


/**
 * Export student merits for the current year
 */
async function exportCurrentYearMerits() {
    const users = await (
        await firebase.database().ref(`/Logs/Merits/${getYear()}/`).once('value')
    ).val();

    const merits = {};
        
    for (userId in users) {
		const user = users[userId];
        const keys = Object.keys(user);
    
        keys.forEach(key => {
            merits[key] = user[key];
        });
    }
	
    exportToCSV({
		content: merits,
		filename: 'merits_export.csv'
	});
}