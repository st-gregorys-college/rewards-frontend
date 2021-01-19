//!  ------------------------------------------------------------------------------------------
//!
//!  admin.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function addReasons() {
    var reason = document.getElementById('reasonsField').value;

    if (reason != "") {

        // Add reason from database
        firebase.database().ref('/Items/Reasons/').push(reason);
        
        // Clear input value
        clearInputValue('reasonsField');

        // Tell user a reason has been added
        writeAuditLog(`User added ${reason} as a new dropdown item`, getUser());

        document.getElementById('reasons-error').style = 'display: block; color: green; font-size: 12px; margin-bottom: 10px;';
        writeToElement('reasons-error', `Added reason: ${reason}`);

    } else {
        alert('Please enter a valid reason!');
    }
}

function removeReason(itemIndex) {

    // Remove reason from database
    firebase.database().ref(`Items/Reasons/${itemIndex}/`).remove().then(() => {
        writeAuditLog(`User removed reason at index ${itemIndex}`, getUser());
    });
}

function updatePositiveMeritValue() {
    var newValue = document.getElementById('positiveMeritField').value;

    if (newValue != "") {
        firebase.database().ref('Items/PositiveMerit/').update({
            Value: parseInt(newValue)
        }).then(() => {
            writeAuditLog(`User updated the value of a positive merit to ${newValue}`, getUser());
        });

        document.getElementById('positive-merit-error').style = 'display: block; color: green; font-size: 12px; margin-bottom: 0px;';
        writeToElement('positive-merit-error', `Updated positive merit value to: ${newValue}`);
    }
}

// Export database nodes to CSV file
function exportData(type) {
    var csvContent = "data:text/csv;charset=utf-8,";

    if (type == 'Students') {
        csvContent += ['Homeroom', 'Merit Points', 'Name', 'Points', 'Student Number', 'Total Awards', 'Total Points', 'Year Group', 'FCM Token', 'Last Logon', 'Profile URL', '\r\n'];

        allStudents.forEach(student => {
            console.log(Object.values(student))
            csvContent += (Object.values(student) + ',\r\n');
        });

        downloadExport(csvContent, 'student_export.csv');
    }

    if (type == 'Staff') {
        csvContent += ['Year Coordinator', 'Administrator Access', 'Last Login', '\r\n'];

        allStaff.forEach(staff => {
            csvContent += (Object.values(staff) + ',\r\n');
        });

        downloadExport(csvContent, 'staff_export.csv');
    }

    if (type == 'Logs') {
        firebase.database().ref('Logs/Staff/').once('value', snapshot => {

            var staffList = Object.keys(snapshot.val());
            
            snapshot.forEach(logs => {
                console.log(logs.val())
            })

            // snapshot.forEach(logs => {
                

            //         logs.forEach(staff => {
            //             csvContent += (" ,\r\n");

            //             console.log(Object.keys(snapshot.val()));
                        

            //             ii++;
            //         });

            //     index++;
            // });

            //downloadExport(csvContent, 'logs_export.csv');

            // csvContent += (Object.keys(staff.val())[ii] + ",\r\n");
            //             csvContent += (" ,\r\n");
            //             csvContent += ["Points","Reason","Name","Time","\r\n"];

            //             staff.forEach(log => {
            //                 csvContent += (Object.values(log.val()) + ",\r\n");
            //             });
        })
    }
}

function downloadExport(content, filename) {
    // Download CSV
    var encodedUri = encodeURI(content);
    var link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link); 
    link.click();
}

var operator = ''

function dataTypeDropdown(itemText) {
    document.getElementById('dataTypeDropdown').innerHTML = `Data Type: <strong>${itemText}</strong>`;

    document.getElementById('reason-dropdown').style = 'display: none;';
    document.getElementById('operator-dropdown').style = 'display: block;';
    document.getElementById('valueInput').style = 'display: block';
}

function operatorDropdown(itemText) {
    document.getElementById('operatorDropdown').innerHTML = `Operator: <strong>${itemText}</strong>`;
    
    operator = itemText;
}

function queryStudents() {
    var inputValue = document.getElementById('valueInput').value;
    var queryStudents = [];
    var index = 0;
    var queryHTML = '';

    if (inputValue != '') {
        if (operator == "Greater than") {
            allStudents.forEach(student => {
                if (student.Points > inputValue) {
                    var firstName = student.Name.substring(0, student.Name.indexOf(' '));
                    var lastName = student.Name.substring(student.Name.indexOf(' '), student.Name.length);

                    queryStudents[index] = {Points: student.Points, FirstName: firstName, LastName: lastName, StudentNumber: student.StudentNumber, YearGroup: student.YearGroup};
                    index++;
                }
            });

            // Sort students via their last name
            queryStudents.sort(sortArrayByKey("LastName"));

            queryStudents.forEach(student => {
                queryHTML += `<div class="alert alert-primary" style="font-size: 14px"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - Year ${student.YearGroup} - Points ${student.Points}</div>`;
            });

        } else if (operator == "Less than") {
            allStudents.forEach(student => {
                if (student.Points < inputValue) {
                    var firstName = student.Name.substring(0, student.Name.indexOf(' '));
                    var lastName = student.Name.substring(student.Name.indexOf(' '), student.Name.length);

                    queryStudents[index] = {Points: student.Points, FirstName: firstName, LastName: lastName, StudentNumber: student.StudentNumber, YearGroup: student.YearGroup};
                    index++;
                }
            });

            // Sort students via their last name
            queryStudents.sort(sortArrayByKey("LastName"));

            queryStudents.forEach(student => {
                queryHTML += `<div class="alert alert-primary" style="font-size: 14px"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - Year ${student.YearGroup} - Points ${student.Points}</div>`;
            });
        } else if (operator == "Equal to") {
            allStudents.forEach(student => {
                if (student.Points == inputValue) {
                    var firstName = student.Name.substring(0, student.Name.indexOf(' '));
                    var lastName = student.Name.substring(student.Name.indexOf(' '), student.Name.length);

                    queryStudents[index] = {Points: student.Points, FirstName: firstName, LastName: lastName, StudentNumber: student.StudentNumber, YearGroup: student.YearGroup};
                    index++;
                }
            });

            // Sort students via their last name
            queryStudents.sort(sortArrayByKey("LastName"));

            queryStudents.forEach(student => {
                queryHTML += `<div class="alert alert-primary" style="font-size: 14px"><strong>${student.LastName} ${student.FirstName}</strong> (${student.StudentNumber}) - Year ${student.YearGroup} - Points ${student.Points}</div>`;
            });
        }

        document.getElementById('student-query-list').innerHTML = queryHTML;
    }
}

function removeAdministrator(username) {
    if (username != "administrator") {
        firebase.database().ref(`Users/Staff/${username}`).update({
        isAdministrator: false
    }).then(() => {
        writeAuditLog(`User removed ${username} from the administrator group`, getUser());
    });
    } else {
        alert('You cannot remove the local admin from administrator group.');
    }
}

function addAdministrator() {
    var username = document.getElementById('userInputField').value;

    if (username != '') {
        firebase.database().ref(`Users/Staff/${username}`).update({
            isAdministrator: true
        }).then(() => {
            writeAuditLog(`User added ${username} to the administrator group`, getUser());
        });

        document.getElementById('userInputField').value = "";
    }
}

function removeYearCoordinator(username) {
    if (username != 'administrator') {
        firebase.database().ref(`Users/Staff/${username}/YearCoordinator`).remove().then(() => {
            writeAuditLog(`User remove ${username} from the yearcoodinator group`, getUser());
        });
    } else {
        alert('You cannot remove the local admin the year coordinator group.');
    }    
}

function addYearCoordinator() {
    var username = document.getElementById('yearcoordinatorInputField').value;
    var yearGroup = document.getElementById('yearGroupInputField').value;

    if (username != '' && yearGroup != '') {
        firebase.database().ref(`Users/Staff/${username}`).update({
            YearCoordinator: yearGroup,
            isAdministrator: false
        }).then(() => {
            writeAuditLog(`User added ${username} to the yearcoordinator group`, getUser());
        });
    } 

    document.getElementById('yearcoordinatorInputField').value = '';
    document.getElementById('yearGroupInputField').value = '';
}

function syncProfilePictures() {
    allStudents.forEach(student => {
        var studentNumber = student.StudentNumber;

        try {
            firebase.storage().ref(`student-profile-pictures/${studentNumber}.jpg`).getDownloadURL().then(url => {
                firebase.database().ref(`Users/Students/${studentNumber}`).update({
                    profileUrl: url
                });
            });
        } catch {
            console.log('Profile picture does not exist!');
        }
    });
}

function disableUserAccount(user) {
    if (user != '') {
        disableUser(user);
        writeToElement('disabledUsers-access-error', `${user} has been disabled.`);
        clearInputValue('disabledUsersInputField');
    }
}

function enableUserAccount(user) {
    if (user != '') {
        enableUser(user);
        writeToElement('disabledUsers-access-error', `${user} has been enabled.`)
    }
}

function addStudentServicesStaff(user) {
    if (user != '') {
        firebase.database().ref(`Users/Staff/${user}`).update({
            StudentServices: true,
            isAdministrator: false
        });
    }
}

function removeStudentServicesStaff(user) {
    if (user != '') {
        firebase.database().ref(`Users/Staff/${user}/StudentServices`).remove();
    }
}

function queryStaffLogs(user) {
    if (user != '') {

        // Clear out existing values
        writeToElement('staffLogs-positivemerits-list', '');
        writeToElement('staffLogs-logs-list', '');

        // Query all logs created by staff member
        firebase.database().ref(`Logs/Staff/${user}`).once('value', logs => {
            firebase.database().ref(`Logs/PositiveMerits/${user}`).once('value', positiveMerits => {
                if (positiveMerits.val()) {
                    positiveMerits.forEach(positiveMerit => {
                        document.getElementById('staffLogs-positivemerits-list').innerHTML += 
                        `<div class="alert alert-primary">
                            <div style="font-size: 14px;"><strong>${positiveMerit.val().StudentName}</strong> - ${positiveMerit.val().Reason} - ${positiveMerit.val().Points} points - ${positiveMerit.val().Time}
                            </div>
                        </div>`
                    });
                }

                if (logs.val()) {
                    logs.forEach(log => {
                        document.getElementById('staffLogs-logs-list').innerHTML += 
                        `<div class="alert alert-primary">
                            <div style="font-size: 14px;"><strong>${positiveMerit.val().StudentName}</strong> - ${positiveMerit.val().Reason} - ${positiveMerit.val().Points} points - ${positiveMerit.val().Time}
                            </div>
                        </div>`
                    });
                }
            });
        });
    }
}

function updatePointModifiers() {
    var error = false;
    var numbers = [1, 2, 3];

    // Error Checking
    for (i = 7; i <= 12 && error != true; i++) {
        var inputValue = parseInt(document.getElementById(`year${i}modifier`).value);
        
        if (numbers.includes(inputValue) == false) {
            error = true;
        }
    }

    // Update the values in database
    if (error == false) {
        firebase.database().ref('Items/PointModifiers').update({
            Year7: parseInt(document.getElementById('year7modifier').value),
            Year8: parseInt(document.getElementById('year8modifier').value),
            Year9: parseInt(document.getElementById('year9modifier').value),
            Year10: parseInt(document.getElementById('year10modifier').value),
            Year11: parseInt(document.getElementById('year11modifier').value),
            Year12: parseInt(document.getElementById('year12modifier').value)
        });
    
        document.getElementById('pointmod-error').style = "display: block; color: green; margin-top: 16px;";
    } else {
        document.getElementById('pointmod-error').style = "display: block; color: red; margin-top: 16px;";
        document.getElementById('pointmod-error').innerHTML = "You must enter a number more than 0 and less than 4!";
    }
}

function generateStudentsWithIncorrectPoints() {

    // Get all students from the database
	firebase.database().ref('Users/Students/').once('value', students => {

		let numberOfStudentsWithIncorrectPoints = 0;

		// Use the snapshot of all students and iterate through them
		students.forEach(student => {
			let totalLogPoints = 0;
			let totalProfilePoints = student.val().TotalPoints;

			// Get a list of the students logs information
			firebase.database().ref(`Logs/Students/${student.val().StudentNumber}`).once('value', logs => {

				// Iterate through the students logs and tally a total
				logs.forEach(log => {
					totalLogPoints += parseInt(log.val().Points);
				});

				if (totalLogPoints != totalProfilePoints) {
					console.log(numberOfStudentsWithIncorrectPoints + '. --  ' + student.val().Name + ' has ' + student.val().TotalPoints + ' profile points and ' + totalLogPoints + ' log points.');
					numberOfStudentsWithIncorrectPoints++;

					var pointsToGive = totalLogPoints - student.val().TotalPoints

					firebase.database().ref(`Users/Students/${student.val().StudentNumber}`).update({
						Points: firebase.database.ServerValue.increment(pointsToGive),
						TotalPoints: firebase.database.ServerValue.increment(pointsToGive),
						[getYear()]: firebase.database.ServerValue.increment(pointsToGive)
					});

					console.log(`${pointsToGive} points given to ${student.val().Name}`)
				}
			});
		});
	});
}

function showFullImportConfirmation() {
    document.getElementById('full-importer-confirmation').style.display = "block";
    document.getElementById('fake-full-import').style.display = "none";
    document.getElementById('full-import').style.display = "block";
}

function fullImportConfirmationChecks() {
    if (document.getElementById('full-importer-confirmation-text').value == 'yes'){
        confirmParse(true)
        console.log("Completed.")
        //Hide the modal
        //$('#exampleModalCenter').modal('hide');
    } else {
        document.getElementById('full-import-error-text').style.display = "block"
        document.getElementById('full-import-error-text').innerHTML = "<strong>Error: Please enter yes to confirm.</strong>"
        console.log(document.getElementById('full-importer-confirmation-text').value)
    }
}

// async function testing() {
// 	const students = await firebase.database().ref('/Users/Students/').once('value');

// 	const convertTime12to24 = (time12h) => {
// 		const [time, modifier] = time12h.split(' ');
// 		let [hours, minutes] = time.split(':');
	  
// 		if (hours === '12') {
// 		  hours = '00';
// 		}
	  
// 		if (modifier === 'PM') {
// 		  hours = parseInt(hours, 10) + 12;
// 		}
	  
// 		return `${hours}:${minutes}`;
// 	}

// 	function epoch (date) {
// 		return Date.parse(date)
// 	}

// 	students.forEach(user => {
// 		const student = user.val();

// 		if (!student.lastLogon) return;

// 		const hour24time = convertTime12to24(student.lastLogon.substring(11));

//         // Mon Jun 08 2020 16:47:00 GMT+11
// 		const timestamp = epoch(student.lastLogon.substring(0, 10) + ` 2020 ${hour24time} GMT+11`)

// 		const updatedStudent = {
// 			FCMToken: student.fcmToken || null,
// 			HomeRoom: student.HomeRoom,
// 			LastLogin: timestamp,
// 			MeritPoints: student.MeritPoints,
// 			Name: student.Name,
// 			Points: student.Points,
// 			StudentNumber: student.StudentNumber,
// 			TotalAwards: student.TotalAwards,
// 			TotalPoints: student.TotalPoints,
// 			YearGroup: student.YearGroup,
// 			ProfileURL: student.profileUrl,
// 			YearPoints: {
// 				2020: student["2020"],
// 			}
// 		};

// 		console.log(updatedStudent.Name, updatedStudent.LastLogin);

// 		firebase.database().ref(`/Users/Students/${student.StudentNumber}/`).set(updatedStudent);
// 	});
// }