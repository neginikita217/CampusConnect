// This frontend prototype stores its data in the browser.
// It does not call or recreate the C++ backend.

const STUDENTS_KEY = "campusConnectFrontendStudents";
const REQUESTS_KEY = "campusConnectFrontendRequests";

const sampleStudents = [
    {
        id: "1001",
        name: "Aarav Mehta",
        department: "Computer Science",
        year: "2",
        skills: ["C++", "Algorithms"],
        interests: ["Robotics", "Photography"],
        introduction: "I enjoy building small software projects and learning about robotics.",
        isSample: true
    },
    {
        id: "1002",
        name: "Diya Nair",
        department: "Information Technology",
        year: "3",
        skills: ["UI Design", "Figma"],
        interests: ["Reading", "Robotics"],
        introduction: "I like making clear interfaces and working with creative teams.",
        isSample: true
    },
    {
        id: "1003",
        name: "Rohan Iyer",
        department: "Electrical Engineering",
        year: "1",
        skills: ["Arduino", "Embedded Systems"],
        interests: ["Music", "Cycling"],
        introduction: "I am exploring electronics and beginner-friendly hardware projects.",
        isSample: true
    },
    {
        id: "1004",
        name: "Ananya Das",
        department: "Mechanical Engineering",
        year: "4",
        skills: ["3D Modeling", "CAD"],
        interests: ["Robotics", "Volunteering"],
        introduction: "I enjoy practical design work and helping with campus activities.",
        isSample: true
    }
];

let students = [];
let requests = [];

function getStoredData(key, fallback) {
    const savedData = localStorage.getItem(key);

    if (!savedData) {
        return fallback;
    }

    try {
        return JSON.parse(savedData);
    } catch (error) {
        return fallback;
    }
}

function saveData() {
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
}

function loadData() {
    students = getStoredData(STUDENTS_KEY, sampleStudents);
    requests = getStoredData(REQUESTS_KEY, []);

    if (!Array.isArray(students) || students.length === 0) {
        students = sampleStudents;
    }

    if (!Array.isArray(requests)) {
        requests = [];
    }

    saveData();
}

function cleanList(value) {
    return value
        .split(",")
        .map(function (item) {
            return item.trim();
        })
        .filter(function (item) {
            return item.length > 0;
        });
}

function escapeText(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function makeTags(items, className) {
    return items.map(function (item) {
        return '<span class="tag ' + className + '">' + escapeText(item) + "</span>";
    }).join("");
}

function findStudent(studentId) {
    return students.find(function (student) {
        return student.id === studentId;
    });
}

function studentCard(student, extraText) {
    const sampleBadge = student.isSample
        ? '<span class="sample-badge">Sample record</span>'
        : '<span class="sample-badge">Registered here</span>';

    return `
        <article class="student-card">
            <h3>${escapeText(student.name)}</h3>
            <p class="student-meta">ID: ${escapeText(student.id)} &middot; Year ${escapeText(student.year)}</p>
            <p><strong>Branch:</strong> ${escapeText(student.department)}</p>
            <p><strong>Skills</strong></p>
            <div class="tag-list">${makeTags(student.skills, "")}</div>
            <p><strong>Interests</strong></p>
            <div class="tag-list">${makeTags(student.interests, "interest")}</div>
            ${extraText || ""}
            ${sampleBadge}
        </article>
    `;
}

function updateDashboard() {
    document.getElementById("student-count").textContent = students.length;
    document.getElementById("pending-count").textContent = requests.filter(function (request) {
        return request.status === "Pending";
    }).length;
    document.getElementById("accepted-count").textContent = requests.filter(function (request) {
        return request.status === "Accepted";
    }).length;
}

function displayDirectory() {
    const searchTerm = document.getElementById("directory-search").value.toLowerCase().trim();
    const studentList = document.getElementById("student-list");
    const matchingStudents = students.filter(function (student) {
        const searchableText = [
            student.name,
            student.id,
            student.department,
            student.skills.join(" "),
            student.interests.join(" ")
        ].join(" ").toLowerCase();

        return searchableText.includes(searchTerm);
    });

    if (matchingStudents.length === 0) {
        studentList.innerHTML = '<p class="empty-state">No students match your search.</p>';
        return;
    }

    studentList.innerHTML = matchingStudents.map(function (student) {
        return studentCard(student);
    }).join("");
}

function sharedItems(firstList, secondList) {
    return firstList.filter(function (firstItem) {
        return secondList.some(function (secondItem) {
            return firstItem.toLowerCase() === secondItem.toLowerCase();
        });
    });
}

function displayMatches() {
    const selectedStudent = findStudent(document.getElementById("match-student").value);
    const matchList = document.getElementById("match-list");

    if (!selectedStudent) {
        matchList.innerHTML = '<p class="empty-state">Select a student to see the demonstration matches.</p>';
        return;
    }

    const matches = students
        .filter(function (candidate) {
            return candidate.id !== selectedStudent.id;
        })
        .map(function (candidate) {
            const sharedSkills = sharedItems(selectedStudent.skills, candidate.skills);
            const sharedInterests = sharedItems(selectedStudent.interests, candidate.interests);

            return {
                candidate: candidate,
                sharedSkills: sharedSkills,
                sharedInterests: sharedInterests,
                score: sharedSkills.length * 10 + sharedInterests.length * 5
            };
        })
        .filter(function (match) {
            return match.score > 0;
        })
        .sort(function (firstMatch, secondMatch) {
            return secondMatch.score - firstMatch.score;
        });

    if (matches.length === 0) {
        matchList.innerHTML = '<p class="empty-state">No shared skills or interests found for this student.</p>';
        return;
    }

    matchList.innerHTML = matches.map(function (match) {
        const details = `
            <p><strong>Match score:</strong> ${match.score}</p>
            <p><strong>Shared skills:</strong> ${escapeText(match.sharedSkills.join(", ") || "None")}</p>
            <p><strong>Shared interests:</strong> ${escapeText(match.sharedInterests.join(", ") || "None")}</p>
            <p class="helper-text">Basic frontend demonstration calculation</p>
        `;
        return studentCard(match.candidate, details);
    }).join("");
}

function addStudentOptions() {
    const selectIds = ["match-student", "request-sender", "request-receiver"];

    selectIds.forEach(function (selectId) {
        const select = document.getElementById(selectId);
        const currentValue = select.value;
        const firstOption = selectId === "match-student"
            ? '<option value="">Select a student</option>'
            : '<option value="">Choose a student</option>';

        select.innerHTML = firstOption + students.map(function (student) {
            return '<option value="' + escapeText(student.id) + '">' +
                escapeText(student.name) + " (" + escapeText(student.id) + ")</option>";
        }).join("");

        if (findStudent(currentValue)) {
            select.value = currentValue;
        }
    });
}

function displayRequests() {
    const requestList = document.getElementById("request-list");

    if (requests.length === 0) {
        requestList.innerHTML = '<p class="empty-state">No connection requests yet.</p>';
        return;
    }

    requestList.innerHTML = requests.map(function (request) {
        const sender = findStudent(request.senderId);
        const receiver = findStudent(request.receiverId);
        const senderName = sender ? sender.name : request.senderId;
        const receiverName = receiver ? receiver.name : request.receiverId;
        const statusClass = request.status.toLowerCase();
        let actions = "";

        if (request.status === "Pending") {
            actions = `
                <div class="request-actions">
                    <button class="button button-small button-primary" data-action="accept" data-request-id="${request.id}">Accept</button>
                    <button class="button button-small button-danger" data-action="reject" data-request-id="${request.id}">Reject</button>
                </div>
            `;
        }

        return `
            <article class="request-card">
                <div>
                    <p><strong>${escapeText(senderName)}</strong> wants to connect with <strong>${escapeText(receiverName)}</strong></p>
                    <small>Request ${escapeText(request.id)}</small>
                </div>
                <span class="status status-${statusClass}">${escapeText(request.status)}</span>
                ${actions}
            </article>
        `;
    }).join("");
}

function showMessage(elementId, message, isError) {
    const messageElement = document.getElementById(elementId);
    messageElement.textContent = message;
    messageElement.classList.toggle("error", isError);
}

function registerStudent(event) {
    event.preventDefault();

    const newStudent = {
        id: document.getElementById("student-id").value.trim(),
        name: document.getElementById("full-name").value.trim(),
        department: document.getElementById("department").value.trim(),
        year: document.getElementById("year").value,
        skills: cleanList(document.getElementById("skills").value),
        interests: cleanList(document.getElementById("interests").value),
        introduction: document.getElementById("introduction").value.trim(),
        isSample: false
    };

    if (findStudent(newStudent.id)) {
        showMessage("registration-message", "That student ID is already registered.", true);
        return;
    }

    if (newStudent.skills.length === 0 || newStudent.interests.length === 0) {
        showMessage("registration-message", "Please add at least one skill and one interest.", true);
        return;
    }

    students.push(newStudent);
    saveData();
    document.getElementById("registration-form").reset();
    showMessage("registration-message", "Student registered successfully.", false);
    refreshPage();
}

function sendRequest(event) {
    event.preventDefault();
    const senderId = document.getElementById("request-sender").value;
    const receiverId = document.getElementById("request-receiver").value;

    if (!senderId || !receiverId) {
        showMessage("request-message", "Please choose both students.", true);
        return;
    }

    if (senderId === receiverId) {
        showMessage("request-message", "A student cannot send a request to themselves.", true);
        return;
    }

    const alreadyExists = requests.some(function (request) {
        const sameDirection = request.senderId === senderId && request.receiverId === receiverId;
        const reverseDirection = request.senderId === receiverId && request.receiverId === senderId;
        return (sameDirection || reverseDirection) &&
            (request.status === "Pending" || request.status === "Accepted");
    });

    if (alreadyExists) {
        showMessage("request-message", "A pending or accepted request already exists for these students.", true);
        return;
    }

    requests.push({
        id: "R" + Date.now(),
        senderId: senderId,
        receiverId: receiverId,
        status: "Pending"
    });
    saveData();
    document.getElementById("request-form").reset();
    showMessage("request-message", "Connection request sent.", false);
    refreshPage();
}

function updateRequest(requestId, newStatus) {
    const request = requests.find(function (item) {
        return item.id === requestId;
    });

    if (request) {
        request.status = newStatus;
        saveData();
        refreshPage();
    }
}

function refreshPage() {
    updateDashboard();
    addStudentOptions();
    displayDirectory();
    displayMatches();
    displayRequests();
}

document.getElementById("registration-form").addEventListener("submit", registerStudent);
document.getElementById("request-form").addEventListener("submit", sendRequest);
document.getElementById("directory-search").addEventListener("input", displayDirectory);
document.getElementById("match-student").addEventListener("change", displayMatches);
document.getElementById("request-list").addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");

    if (button) {
        const newStatus = button.dataset.action === "accept" ? "Accepted" : "Rejected";
        updateRequest(button.dataset.requestId, newStatus);
    }
});
document.getElementById("menu-button").addEventListener("click", function () {
    document.getElementById("navigation").classList.toggle("open");
});

loadData();
refreshPage();
