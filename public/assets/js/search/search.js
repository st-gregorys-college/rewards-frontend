//!  ------------------------------------------------------------------------------------------
//!
//!  search.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


var allStudentRecords = [];

// Get a snapshot of all students when the page loads and when student data is changed
firebase.database().ref('/Users/').once('value', students => {
    var index = 0;

    // Stop array from populating with the same person multiple times
    allStudentRecords = [];

    students.forEach(student => {
        var Name = student.val().Name;
        var FirstName = Name.substring(0, Name.indexOf(' ')).toLowerCase();
        var LastName = Name.substring(Name.indexOf(' ') + 1, Name.length).toLowerCase().replace("'", '').replace("-", '').replace(' ', '');
        var FullName = Name.substring(0, Name.indexOf(' ')) + ' ' + Name.substring(Name.indexOf(' ') + 1, Name.Length);

        allStudentRecords[index] = {FirstName: FirstName, LastName: LastName, Name: FullName, StudentNumber: student.val().StudentNumber, YearGroup: student.val().YearGroup};
        index++;
    });

    allStudentRecords.sort(sortArrayByKey('LastName'));
});


function searchForStudents() {
    const input = document.getElementById('inputField');

    // Clear all inputs and hide all dropdowns before searching again
    for (i = 1; i <= 5; i++) {
        hideElement(`studentItem${i}`);
        document.getElementById(`form${i}`).querySelectorAll('.col-sm-6')[0].innerHTML = '';
        document.getElementById(`form${i}`).classList.remove('was-validated');
        document.getElementById(`reasonSelect${i}`).value = "";
        document.getElementById(`collapse${i}`).classList.remove('show');
    }

    // Input is clear
    if (input.value.length === 0) return;

    if (!isNaN(input.value)) {
        let index = 1;

        allStudentRecords.forEach(student => {
            if (!student.StudentNumber.startsWith(input.value.toString())) return;
            if (index === 6) return; // 5 students already shown

            writeToElement(`studentName${index}`, `${student.Name} (${student.StudentNumber}/${student.YearGroup})`);
            setElementAttribute(`studentName${index}`, 'name', student.Name);
            setElementAttribute(`studentName${index}`, 'yeargroup', student.YearGroup);
            setElementAttribute(`studentName${index}`, 'studentid', student.StudentNumber);
            setElementAttribute(`studentProfile${index}`, 'studentNumber', student.StudentNumber);
            showElement(`studentItem${index}`);

            index++;
        });
    } else {
        let index = 1;

        allStudentRecords.forEach(student => {
            const lowerInput = input.value.toLowerCase();

            const half1 = lowerInput.substring(0, lowerInput.indexOf(' '));
            const half2 = lowerInput.substring(lowerInput.indexOf(' ') + 1);
            
            if (index === 6) return; // 5 students already shown

            if (student.FirstName.startsWith(half1) && student.LastName.startsWith(half2) ||
                student.FirstName.startsWith(half2) && student.LastName.startsWith(half1))
                {
                    writeToElement(`studentName${index}`, `${student.Name} (${student.StudentNumber}/${student.YearGroup})`);
                    setElementAttribute(`studentName${index}`, 'name', student.Name);
                    setElementAttribute(`studentName${index}`, 'yeargroup', student.YearGroup);
                    setElementAttribute(`studentName${index}`, 'studentid', student.StudentNumber);
                    setElementAttribute(`studentProfile${index}`, 'studentNumber', student.StudentNumber);
                    showElement(`studentItem${index}`);

                    index++;
                }
        });
    }
}