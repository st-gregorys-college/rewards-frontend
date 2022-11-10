//!  ------------------------------------------------------------------------------------------
//!
//!  search.js
//!  St Gregory's College Rewards System
//!
//!  Developed by Cooper Beltrami and Robert Bisset
//!  Copyright (c) 2020-2021 Cooper Beltrami & Robert Bisset. All Rights Reserved
//!
//!  ------------------------------------------------------------------------------------------


let studentSearchList = [];

let archivedStudentsList = null;
let currentStudentsList = null;


// Gets a list of students when the page loads
window.addEventListener('load', async () => {
    if (!currentStudentsList) currentStudentsList = await getStudents();

    // Load in current students into studentSearchList because first 
    // option in the dropdown is current.
    studentSearchList = currentStudentsList;

    // Show search filter if the user is an administrator
    if (await isAdministrator()) {
        document.querySelector('#search-filter-container').classList.remove('hidden');
        document.querySelector('#accordion-filter-padding').classList.remove('hidden');
    }
});


/**
 * 
 */
async function searchFilter() {
    const searchFilter = document.querySelector('#search-filter').value;

    if (searchFilter === 'current') {
        studentSearchList = currentStudentsList;
    } else if (searchFilter === 'archived') {
        await loadStudentList(); // Reset student list query

        // If archived students haven't been requested before, download them.
        if (!archivedStudentsList) {
            archivedStudentsList = await getArchivedStudents();
        }

        studentSearchList = archivedStudentsList;
    } else if (searchFilter === 'all') {
        await loadStudentList(); // Reset student list query

        // If archived students haven't been requested before, download them.
        if (!archivedStudentsList) {
            archivedStudentsList = await getArchivedStudents();
        }

        studentSearchList = [...currentStudentsList, ...archivedStudentsList];
    }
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
        hideElement(`studentAccordionItem${i}`);
        document.getElementById(`form${i}`).querySelectorAll('.col-sm-4')[1].innerHTML = '';
        document.getElementById(`form${i}`).classList.remove('was-validated');
        document.getElementById(`reasonSelect${i}`).value = "";
        document.getElementById(`collapse${i}`).classList.remove('show');
    }

    // Input is clear
    if (input.value.length === 0) return;

    if (!isNaN(input.value)) {
        let index = 1;

        studentSearchList.forEach(student => {
            console.log(student.Name, student.StudentNumber);
            if (!student || !student.StudentNumber) return;
            if (!student.StudentNumber.startsWith(input.value.toString())) return;
            if (index === 6) return; // 5 students already shown

            setElementAttribute(`studentName${index}`, 'name', student.Name);
            setElementAttribute(`studentName${index}`, 'yeargroup', student.YearGroup);
            setElementAttribute(`studentName${index}`, 'studentid', student.StudentNumber);
            setElementAttribute(`studentProfile${index}`, 'archived', student.Archived);
            setElementAttribute(`studentProfile${index}`, 'studentNumber', student.StudentNumber);
            
            const profilePicturePath = (student.Archived ? '/assets/img/user.png' : student.ProfileURL || '/assets/img/user.png');

            document.querySelector(`#studentAccordionItem${index}`).querySelector('.search-avatar').style = `background-image:url(${profilePicturePath});`;
            document.querySelector(`#studentAccordionItem${index}`).querySelector('.subtext').innerText = `Year ${student.YearGroup} · ${student.Archived ? 'Left in ' + student.Left : student.House}`;
            document.querySelector(`#studentAccordionItem${index}`).querySelector('.name').innerHTML = `${student.Name} (${student.StudentNumber}) ${student.Archived ? '<div class="badge badge-lg badge-rounded-circle bg-warning-soft ms-2">Archived</div>' : ''}`;

            // If the student is archived don't allow the dropdown to open and allocate points
            if (student.Archived) {
                document.querySelector(`#studentName${index}`).removeAttribute('data-bs-toggle');
                document.querySelector(`#studentName${index}`).style = "cursor:default;";
            }

            showElement(`studentAccordionItem${index}`);

            index++;
        });
    } else {
        let index = 1;

        studentSearchList.forEach(student => {
            const lowerInput = input.value.toLowerCase();

            const half1 = lowerInput.substring(0, lowerInput.indexOf(' '));
            const half2 = lowerInput.substring(lowerInput.indexOf(' ') + 1);
            
            if (index === 6) return; // 5 students already shown

            if (student.FirstName.startsWith(half1) && student.LastName.startsWith(half2) ||
                student.FirstName.startsWith(half2) && student.LastName.startsWith(half1))
                {
                    setElementAttribute(`studentName${index}`, 'name', student.Name);
                    setElementAttribute(`studentName${index}`, 'yeargroup', student.YearGroup);
                    setElementAttribute(`studentName${index}`, 'studentid', student.StudentNumber);
                    setElementAttribute(`studentProfile${index}`, 'archived', student.Archived);
                    setElementAttribute(`studentProfile${index}`, 'studentNumber', student.StudentNumber);

                    // Profile pic
                    const profilePicturePath = (student.Archived ? '/assets/img/user.png' : student.ProfileURL || '/assets/img/user.png');

                    document.querySelector(`#studentAccordionItem${index}`).querySelector('.search-avatar').style = `background-image:url(${profilePicturePath});`;
                    document.querySelector(`#studentAccordionItem${index}`).querySelector('.subtext').innerText = `Year ${student.YearGroup} · ${student.Archived ? 'Left in ' + student.Left : student.House}`;
                    document.querySelector(`#studentAccordionItem${index}`).querySelector('.name').innerHTML = `${student.Name} (${student.StudentNumber}) ${student.Archived ? '<div class="badge badge-lg badge-rounded-circle bg-warning-soft ms-2">Archived</div>' : ''}`;
                    
                    // If the student is archived don't allow the dropdown to open and allocate points
                    if (student.Archived) {
                        document.querySelector(`#studentName${index}`).removeAttribute('data-bs-toggle');
                        document.querySelector(`#studentName${index}`).style = "cursor:default;";
                    }

                    showElement(`studentAccordionItem${index}`);

                    index++;
                }
        });
    }
}