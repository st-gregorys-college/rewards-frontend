//!  ------------------------------------------------------------------------------------------
//!
//!  search.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


let studentList = null;


window.addEventListener('load', async () => {
    if (!studentList) return studentList = await getStudents();
});


/**
 * Gets and returns a list of all students and sorts them based
 * on the parameters passed.
 * @param {String} key The key used to order the object of students
 * @param {String} order Either ascending or descending order
 * @param {Number} year Year group of students to return
 * @returns {Array} Sorted array of all students
 */
async function getStudents(key, order, year) {
    let tempStudents = null;

    // If a year group is specified, specify the students to return
    if (year) {
        tempStudents = await firebase.database().ref('/Users/').orderByChild('YearGroup').equalTo(year.toString()).once('value');
    } else {
        tempStudents = await firebase.database().ref('/Users/').once('value');
    }

    if (!tempStudents) return; // Ensure there are students

    let students = [];

    tempStudents.forEach(student => {
        const name = student.val().Name.toLowerCase();

        students.push({
            FirstName: name.split(' ')[0],
            LastName: name.substring(name.indexOf(' ')).replace(/\s/g, ''),
            ...student.val(),
        });
    });

    return students.sort(sortArrayByKey(key || 'LastName', order || 'asc'));
}


/**
 * Determine if the search term is a student name or number and
 * make a search against all students. Shows up to 5 students who
 * match the search criteria
 */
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

        studentList.forEach(student => {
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

        studentList.forEach(student => {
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