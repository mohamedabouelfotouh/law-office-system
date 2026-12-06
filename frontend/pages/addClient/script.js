// انا هعمل لكل حقل function 

function checkInputName() {
    const inputName = document.getElementById('inputName').value.trim().replace(/\s+/g, ' ');
    const errorMasage = document.querySelector(".input-name-container .error-msg");

    const nameRegex = /^[\u0621-\u064Aa-zA-Z]+(?:[\s'-][\u0621-\u064Aa-zA-Z]+)*$/;


    if (inputName.length < 2 || inputName.length > 50) {
        errorMasage.classList.add('show');
        return errorMasage.textContent = 'The name must be between 2 and 50 characters long.'
    } else {
        errorMasage.classList.remove('show');
        if (!nameRegex.test(inputName)) {
            errorMasage.classList.add('show');
            return errorMasage.textContent = "Please enter a valid name using only letters; no numbers or symbols are allowed."
        } else {
            errorMasage.classList.remove('show');
        }
    }

    return `The Name is True`;
}


const submitBtn = document.getElementById("submitBtn").addEventListener('click', (e) => {
    e.preventDefault()
    console.log(checkInputName())
})