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
    const input = document.getElementById('inputField');
    
    resetSearchInterface();
    
    // Input is clear
    if (!input.value) return;

    if (!isNaN(input.value)) {
        let index = 0;

        allStudentRecords.forEach(student => {
            if (!student.StudentNumber.startsWith(input.value.toString())) return;
            if (index >= 5) return;

            returnedSearchStudents[index] = {
                Name: student.Name,
                StudentNumber: student.StudentNumber,
                YearGroup: student.YearGroup
            };

            returnedStudentCount++;

            writeToElement(`studentName${index}`, `${student.Name} (${student.StudentNumber}/${student.YearGroup})`);
            setElementAttribute(`profileButton${index}`, 'studentNumber', student.StudentNumber);
            showElement(`studentObject${index}`);

            index++;
        });
    } else {
        let index = 0;

        allStudentRecords.forEach(student => {
            const lowerInput = input.value.toLowerCase();

            const half1 = lowerInput.substring(0, lowerInput.indexOf(' '));
            const half2 = lowerInput.substring(lowerInput.indexOf(' ') + 1);

            if (student.FirstName.startsWith(half1) && student.LastName.startsWith(half2) ||
                student.FirstName.startsWith(half2) && student.LastName.startsWith(half1))
                {
                    if (index >= 5) return;

                    returnedSearchStudents[index] = {
                        Name: student.Name,
                        StudentNumber: student.StudentNumber,
                        YearGroup: student.YearGroup
                    };

                    returnedStudentCount++;

                    writeToElement(`studentName${index}`, `${student.Name} (${student.StudentNumber}/${student.YearGroup})`);
                    setElementAttribute(`profileButton${index}`, 'studentNumber', student.StudentNumber);
                    showElement(`studentObject${index}`);

                    index++;
                }
        });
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