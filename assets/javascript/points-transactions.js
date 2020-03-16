function updateStudentData(elementId) {
  var studentNumber = studentData[elementId][1]
  var studentName = studentData[elementId][0]
  var studentYear = studentData[elementId][2]
  var staff = getUser()
  var time = getDate()
  var points = 0
  var reason = ''
  var error = false

  var databaseReference = database.ref('Users/Students/').child(studentNumber)
  var logStudentReference = database.ref('Logs/Students').child(studentNumber)
  var logStaffReference = database.ref('Logs/Staff/').child(staff)

  points => document.getElementById(`coinDropDown${elementId}`).innerText == 'Other' 
    ? parseInt(document.getElementById(`coinInput${elementId}`).value) 
    : points = parseInt(document.getElementById('coinDropDown' + elementId).innerText.replace('Points: +', ''))


    
  // Determine where to get the point input from
  if (document.getElementById(`coinDropDown${elementId}`).innerText == 'Other') {
    // Custom point input
    points = parseInt(document.getElementById(`coinInput${elementId}`).value)
  } else {
    // Dropdown point input
    points = parseInt(document.getElementById('coinDropDown' + elementId).innerText.replace('Points: +', ''))
  }

  // Determine where to get the reason input from
  if (document.getElementById(`reasonDropDown${elementId}`).innerText == 'Other') {
    reason = document.getElementById(`reasonField${elementId}`).value
  } else {
    reason = document.getElementById(`reasonDropDown${elementId}`).innerText.replace('Reason: ', '')
  }

  console.log(points)

  // Data Validation
  if (points == 'Points Selection' || points == 'Other') {
    error = true
    writeToElement('modalErrorText', `Please enter a valid number.`)
    document.getElementById(`coinInput${elementId}`).style.borderColor = "red"
  } else if (points < 1 || points > 50 || points.toString().includes("e") || points.toString().length > 2) {
    error = true
    writeToElement('modalErrorText', `Please enter a number between 1 and 50.`)
    document.getElementById(`coinInput${elementId}`).style.borderColor = "red"
  } else if (reason.length < 5) {
    error = true
    writeToElement('modalErrorText', `Please enter a reason longer than 5 characters.`)
    document.getElementById(`reasonField${elementId}`).style.borderColor = "red"
  } else if (reason == "Reason Selection") { 
    error = true
    writeToElement('modalErrorText', `Please enter a valid reason.`)
    document.getElementById(`reasonDropDown${elementId}`).style.borderColor = "red"
  } else if (reason == "") {
    error = true
    document.getElementById(`reasonDropDown${elementId}`).style.borderColor = "#007bff"
    document.getElementById(`reasonField${elementId}`).style.borderColor = "red"
  }



  if (!error) {
    writeDatabaseLog(staff, studentName, points, time, reason, logStudentReference, logStaffReference)
    writeToModal(studentNumber, points, studentYear, studentName)
    updatePoints(databaseReference, points, false)
  } else {
    document.getElementById(`displayErrorModalButton`).click()
  }

}