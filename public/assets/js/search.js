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
    const input = document.getElementById('searchInput');

    // Clear all inputs and hide all dropdowns before searching again
    for (i = 1; i <= 5; i++) {
        hideElement(`studentItem${i}`);
        document.getElementById(`form${i}`).querySelectorAll('.col-sm-4')[1].innerHTML = '';
        document.getElementById(`form${i}`).classList.remove('was-validated');
        document.getElementById(`reasonSelect${i}`).value = "";
        document.getElementById(`collapse${i}`).classList.remove('show');
    }

    if (!input.value) return;

    // TODO: Refactor student number searching
    if (!isNaN(input.value)) {
        let index = 1;

        STUDENT_LIST.forEach(student => {
            if (!student.StudentNumber.startsWith(input.value.toString())) return;
            if (index === 6) return; // 5 students already shown

            document.querySelector(`#studentName${index}`).innerHTML = `
                <p class="mb-0">${student.Name} <span class="badge bg-success-soft" style="margin-left: 8px; margin-top: -1px">Points: ${student.Points}</span></p>
                <small class="text-gray-700">Year ${student.YearGroup} · ${student.StudentNumber}</small>
            `;
            
            setElementAttribute(`studentName${index}`, 'name', student.Name);
            setElementAttribute(`studentName${index}`, 'yeargroup', student.YearGroup);
            setElementAttribute(`studentName${index}`, 'studentid', student.StudentNumber);
            setElementAttribute(`studentProfile${index}`, 'studentNumber', student.StudentNumber);
            showElement(`studentItem${index}`);

            index++;
        });
    } else {
        const lowerInput = input.value.toLowerCase();

        const half1 = lowerInput.substring(0, lowerInput.indexOf(' '));
        const half2 = lowerInput.substring(lowerInput.indexOf(' ') + 1);

        let students = STUDENT_LIST.filter(student => {
            const first = student.FirstName.toLowerCase();
            const last = student.LastName.toLowerCase();

            const query1 = first.startsWith(half1) && last.startsWith(half2);
            const query2 = first.startsWith(half2) && last.startsWith(half1);

            return query1 || query2;
        });

        students = students.splice(0, 5);

        for (i = 1; i <= students.length; i++) {
            const { Name, Points, StudentNumber, YearGroup } = students[i - 1];

            document.querySelector(`#studentName${i}`).innerHTML = `
                <p class="mb-0">${Name} <span class="badge bg-success-soft" style="margin-left: 8px; margin-top: -1px">Points: ${Points}</span></p>
                <small class="text-gray-700">Year ${YearGroup} · ${StudentNumber}</small>
            `;

            setElementAttribute(`studentName${i}`, 'name', Name);
            setElementAttribute(`studentName${i}`, 'yeargroup', YearGroup);
            setElementAttribute(`studentName${i}`, 'studentid', StudentNumber);
            setElementAttribute(`studentProfile${i}`, 'studentNumber', StudentNumber);
            showElement(`studentItem${i}`);
        }
    }
}