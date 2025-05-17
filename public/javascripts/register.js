const regParams = new URLSearchParams(window.location.search);
const regError = regParams.get("error");
const regErrorDiv = document.getElementById("error-message");

if (regError) {
    if (regError === "duplicate") {
        regErrorDiv.textContent = "Username or email already exists.";
    } else {
        regErrorDiv.textContent = "Registration failed. Please try again.";
    }
    regErrorDiv.style.display = "block";
    regErrorDiv.style.color = "red";
    regErrorDiv.style.fontWeight = "bold";
    regErrorDiv.style.marginBottom = "1rem";
}