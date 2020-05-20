function homeroomButtonClick(homeroomId) {
    firebase.database().ref(`/Users/Students/`).orderByChild('HomeRoom').equalTo(homeroomId).once('value', snapshot => {
        var numberOfStudents = Object.keys(snapshot.val()).length
        var studentsHtml = ''

        // Get the homeroom code
        var homeroomCode = snapshot.child(Object.keys(snapshot.val())[0]).val().HomeRoom
        var yearGroup = snapshot.child(Object.keys(snapshot.val())[0]).val().YearGroup
        var index = 0

        // Clear all homeroom dropdowns
        for (i = 7; i < 12 + 1; i++) {
            hideElement(`year${i}-card`)
        }
        
        writeToElement(`year${yearGroup}-heading`, `Homeroom - ${homeroomCode}`)
        showElement(`year${yearGroup}-card`)

        // Clear all other homeroom cards
        for (i = 7; i < 12 + 1; i++) {
            if (yearGroup != i) {
                hideElement(`year${i}-homerooms`)
            }
        }

        // Load all students into html
        snapshot.forEach(student => {
            studentsHtml += `
            <div class="input-group-prepend student-item studentNameHover" studentnumber="${student.val().StudentNumber}">
                <div class="studentName">${student.val().Name} (${student.val().StudentNumber})</div>
                <div class="input-group-prepend input-group-sm points-input-group">
                    <button class="btn btn-primary btn-sm modifier-buttons" style="border-top-right-radius: 0; border-bottom-right-radius: 0; box-shadow: none;" id="decreaseButton${index}" onclick="document.getElementById('pointsInput' + this.id.replace('decreaseButton', '')).value = parseInt(document.getElementById('pointsInput' + this.id.replace('decreaseButton', '')).value, 10) - 1">-</button>
                    <input type="number" class="points-input-field" style="border-radius: 0; height: 30px; outline: none;" value="0" id="pointsInput${index}">
                    <button class="btn btn-primary btn-sm modifier-buttons" style="border-top-left-radius: 0; border-bottom-left-radius: 0; box-shadow: none;" id="increaseButton${index}" onclick="document.getElementById('pointsInput' + this.id.replace('increaseButton', '')).value = parseInt(document.getElementById('pointsInput' + this.id.replace('increaseButton', '')).value, 10) + 1">+</button>
                </div>
            </div>
            `

            index++
        })

        // Load students into page
        document.getElementById(`year${yearGroup}-homeroom-students`).innerHTML = studentsHtml
    })
}

function cancelHomeroomSearch() {
    var currentUrl = window.location.href
    window.location.href = currentUrl
}