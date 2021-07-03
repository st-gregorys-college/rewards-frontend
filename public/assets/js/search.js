//!  ------------------------------------------------------------------------------------------
//!
//!  search.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


/**
 * Determine if the search term is a student name or number and
 * make a search against all students. Shows up to 5 students who
 * match the search criteria
 */
function searchForStudents() {
    const input = document.querySelector('#searchInput');
    const query = input.value.toString().toLowerCase();
 
    clearSearchAccordion();

    if (!query) return;

    (isNaN(query)) ? searchByName(query) : searchByStudentId(query);
}


/**
 * Clear all inputs and hide all dropdowns before searching again
 */
function clearSearchAccordion() {
    for (i = 1; i <= 5; i++) {
        hideElement(`studentItem${i}`);

        document.getElementById(`form${i}`).querySelectorAll('.col-sm-4')[1].innerHTML = '';
        document.getElementById(`form${i}`).classList.remove('was-validated');
        document.getElementById(`reasonSelect${i}`).value = "";
        document.getElementById(`collapse${i}`).classList.remove('show');
    }
}


/**
 * Search for students meeting the student ID search query
 * 
 * @param {String} query Student search query in the form of a student ID
 */
function searchByStudentId(query) {
    try {
        // Query the array of students if their student number
        // starts with the search term
        let students = STUDENT_LIST.filter(student => {
            const { StudentNumber } = student;
            
            return StudentNumber.toString().startsWith(query);
        });

        // Return 5 students
        students = students.splice(0, 5);

        for (i = 1; i <= students.length; i++) {
            const { Name, Points, StudentNumber, YearGroup } = students[i - 1];

            document.querySelector(`#studentName${i}`).innerHTML = `
                <p class="mb-0">${Name} <span class="badge bg-success-soft" style="margin-left: 8px; margin-top: -1px">Points: ${Points}</span></p>
                <small class="text-gray-700">Year ${YearGroup} · ${StudentNumber}</small>
            `;

            setAttribute(`studentProfile${i}`, 'studentid', StudentNumber);
            showElement(`studentItem${i}`);
        }
    } catch (e) {};
}


/**
 * Search for student meeting the student name search query
 * 
 * @param {String} query Student search query in the form of a student name
 */
function searchByName(query) {
    try {
        const half1 = query.substring(0, query.indexOf(' '));
        const half2 = query.substring(query.indexOf(' ') + 1);

        // Query the array of students
        let students = STUDENT_LIST.filter(student => {
            const first = student.FirstName.toLowerCase();
            const last = student.LastName.toLowerCase();

            const query1 = first.startsWith(half1) && last.startsWith(half2);
            const query2 = first.startsWith(half2) && last.startsWith(half1);

            return query1 || query2;
        });

        // Return 5 students
        students = students.splice(0, 5);

        // Display the results in the accordion
        for (i = 1; i <= students.length; i++) {
            const { Name, Points, StudentNumber, YearGroup } = students[i - 1];

            document.querySelector(`#studentName${i}`).innerHTML = `
                <p class="mb-0">${Name} <span class="badge bg-success-soft" style="margin-left: 8px; margin-top: -1px">Points: ${Points}</span></p>
                <small class="text-gray-700">Year ${YearGroup} · ${StudentNumber}</small>
            `;

            setAttribute(`studentProfile${i}`, 'studentid', StudentNumber);
            showElement(`studentItem${i}`);
        }
    } catch (e) {};
}