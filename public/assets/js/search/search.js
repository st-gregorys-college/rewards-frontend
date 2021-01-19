//!  ------------------------------------------------------------------------------------------
//!
//!  search.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------

function resetSearchInterface() {

    // Show student dropdowns
    showElement('student-dropdowns');

    // Clear all student dropdowns from previous searches
    clearAll();

    // Reset query error text back to default
    hideElement('error-text-search');
    writeToElement('error-text-search', '');

    // Reset save error text back to default
    hideElement('error-text-save');
    writeToElement('error-text-save', '');

    returnedStudentCount = 0;
}

function searchForStudents() {
    var index = 0;
    var inputField = document.getElementById('inputField');

    resetSearchInterface();
    
    if (inputField.value.length == 0) {
        
        // Produce error
        document.getElementById('error-text-search').style = "display: block; margin-bottom: 0;";
        writeToElement('error-text-search', 'Please enter a correct search query.');

    } else {

        // Search using a student number
        if (inputField.value.startsWith('5') || inputField.value.startsWith('6') || inputField.value.startsWith('7')) {

            // Iterate through each student
            allStudentRecords.forEach(student => {

                // Compare input with each student number
                if (student.StudentNumber.startsWith(inputField.value.toString())) {
                    
                    // Allow a max of 5 students to be returned at any one time
                    if (index < 5) {
                        returnedSearchStudents[index] = {Name: student.Name, StudentNumber: student.StudentNumber, YearGroup: student.YearGroup};
                        returnedStudentCount ++;
                        
                        // Show students in student dropdowns
                        writeToElement(`studentName${index}`, `${student.Name} (${student.StudentNumber}/${student.YearGroup})`);
                        setElementAttribute(`profileButton${index}`, 'studentNumber', student.StudentNumber);
                        
                        // Show student dropdown
                        showElement(`studentObject${index}`);
                    }

                    index++;
                }
            });
        } else {
            
            // Iterate through each student
            allStudentRecords.forEach(student => {

                // Two ways of presenting the name, last - first and first - last
                var studentName1 = `${student.FirstName} ${student.LastName}`;
                var studentName2 = `${student.LastName} ${student.FirstName}`;

                // Split the input field contents into two halfs, first name and last name
                var firstHalf = inputField.value.toLowerCase().substring(0, inputField.value.toLowerCase().indexOf(' '));
                var secondHalf = inputField.value.toLowerCase().substring(inputField.value.toLowerCase().indexOf(' ') + 1, inputField.value.length);

                // Compare input with each student name
                if (student.FirstName.startsWith(firstHalf) && student.LastName.startsWith(secondHalf) || student.FirstName.startsWith(secondHalf) && student.LastName.startsWith(firstHalf)) {

                    // Allow a max of 5 students to be returned at any one time
                    if (index < 5) {
                        returnedSearchStudents[index] = {Name: student.Name, StudentNumber: student.StudentNumber, YearGroup: student.YearGroup};
                        returnedStudentCount++;
                        
                        // Show students in student dropdowns
                        writeToElement(`studentName${index}`, `${student.Name} (${student.StudentNumber}/${student.YearGroup})`);
                        setElementAttribute(`profileButton${index}`, 'studentNumber', student.StudentNumber);
                        
                        // Show student dropdown
                        showElement(`studentObject${index}`);
                    }
    
                    index++;
                }
            })
        }
    }
}

function multiStudentSearch() {
    let index = 0;
    let inputField = document.getElementById('inputFieldMulti');

    // Reset Search Interface
    returnedStudentCount = 0;
    clearStudentsMulti();
    
    document.getElementById('multi-student-dropdowns').style.display = 'block';

    if (!inputField.value.length == 0) {
        if (inputField.value.startsWith('5') || inputField.value.startsWith('6') || inputField.value.startsWith('7')) {
            allStudentRecords.forEach(student => {
                if (student.StudentNumber.startsWith(inputField.value.toString())) {
                    if (index < 5) {
                        returnedSearchStudents[index] = {
                            Name: student.Name,
                            StudentNumber: student.StudentNumber,
                            YearGroup: student.YearGroup,
                        }
                        returnedStudentCount++;

                        writeToElement(`multiStudentName${index}`, `${student.Name} (${student.StudentNumber}/${student.YearGroup})`);
                        setElementAttribute(`multiProfileButton${index}`, 'studentNumber', student.StudentNumber);

                        showElement(`multiStudentObject${index}`);
                    }

                    index++;
                }
            });
        } else {
            allStudentRecords.forEach(student => {
                let firstHalf = inputField.value.toLowerCase().substring(0, inputField.value.toLowerCase().indexOf(' '));
                let secondHalf = inputField.value.toLowerCase().substring(inputField.value.toLowerCase().indexOf(' ') + 1, inputField.value.length);

                if (student.FirstName.startsWith(firstHalf) && student.LastName.startsWith(secondHalf) || student.FirstName.startsWith(secondHalf) && student.LastName.startsWith(firstHalf)) {
                    if (index < 5) {
                        returnedSearchStudents[index] = {
                            Name: student.Name,
                            StudentNumber: student.StudentNumber,
                            YearGroup: student.YearGroup,
                        }
                        returnedStudentCount++;

                        writeToElement(`multiStudentName${index}`, `${student.Name} (${student.StudentNumber}/${student.YearGroup})`);
                        setElementAttribute(`multiProfileButton${index}`, 'studentNumber', student.StudentNumber);

                        showElement(`multiStudentObject${index}`);
                    }

                    index++;
                }
            });
        }
    } else {
        // Produce Error
        document.getElementById('multi-student-dropdowns').style.display = 'none';
    }
}