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


// Gets a list of students when the page loads
window.addEventListener('load', async () => {
    if (!studentList) return studentList = await getStudents();
});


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

        studentList.forEach(student => {
            if (!student.StudentNumber.startsWith(input.value.toString())) return;
            if (index === 6) return; // 5 students already shown

            setElementAttribute(`studentName${index}`, 'name', student.Name);
            setElementAttribute(`studentName${index}`, 'yeargroup', student.YearGroup);
            setElementAttribute(`studentName${index}`, 'studentid', student.StudentNumber);
            setElementAttribute(`studentProfile${index}`, 'studentNumber', student.StudentNumber);

            document.querySelector(`#studentAccordionItem${index}`).querySelector('.name').innerText = `${student.Name} (${student.StudentNumber})`;
            document.querySelector(`#studentAccordionItem${index}`).querySelector('.subtext').innerText = `Year ${student.YearGroup} · ${student.House}`;
            document.querySelector(`#studentAccordionItem${index}`).querySelector('.search-avatar').style = `background-image:url(${student.ProfileURL || '/assets/img/user.png'});`;

            showElement(`studentAccordionItem${index}`);

            highlightText(input.value, `studentName${index}`);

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
                    const first = firstCase(lowerInput.split(' ')[0]);
                    const last = lowerInput.substring(lowerInput.indexOf(' ') + 1).toUpperCase();

                    setElementAttribute(`studentName${index}`, 'name', student.Name);
                    setElementAttribute(`studentName${index}`, 'yeargroup', student.YearGroup);
                    setElementAttribute(`studentName${index}`, 'studentid', student.StudentNumber);
                    setElementAttribute(`studentProfile${index}`, 'studentNumber', student.StudentNumber);

                    document.querySelector(`#studentAccordionItem${index}`).querySelector('.name').innerText = `${student.Name} (${student.StudentNumber})`;
                    document.querySelector(`#studentAccordionItem${index}`).querySelector('.subtext').innerText = `Year ${student.YearGroup} · ${student.House}`;
                    document.querySelector(`#studentAccordionItem${index}`).querySelector('.search-avatar').style = `background-image:url(${student.ProfileURL || '/assets/img/user.png'});`;
                    
                    showElement(`studentAccordionItem${index}`);

                    highlightText(last, `studentName${index}`);
                    highlightText(first, `studentName${index}`);

                    index++;
                }
        });
    }
}


/**
 * Highlight text within an element
 * 
 * @param {String} text Text to highlight
 * @param {String} id Element Id
 */
function highlightText(text, id) {
    const name = document.getElementById(id);
    const textIndex = name.innerHTML.indexOf(text);

    if (textIndex >= 0) { 
        name.innerHTML = `${name.innerHTML.substring(0, textIndex)}<span class='highlight'>${name.innerHTML.substring(textIndex, textIndex + text.length)}</span>${name.innerHTML.substring(textIndex + text.length)}`;
    }
}