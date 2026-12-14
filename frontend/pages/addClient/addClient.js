// انا هعمل لكل حقل function 

const showError = (inputEl, msg) => {
    const container = inputEl.closest('.form-field')
    const errorMessage = container?.querySelector(".error-msg");

    if (!errorMessage) return false; // the ele not found

    errorMessage.textContent = msg;
    errorMessage.classList.add("show");
    return false;
}

const clearError = (inputEl) => {
    const container = inputEl.closest('.form-field')
    const errorMessage = container?.querySelector(".error-msg");

    if (!errorMessage) return false; // the ele not found

    errorMessage.textContent = '';
    errorMessage.classList.remove('show');
};

//  remove the space in the value input;
const delSpace = (inputEl) => {
    const cleaned = inputEl.value.trim().replace(/\s+/g, ' ');
    //  هنا انا بحدث البيانات داخل الحقل واتاكد ان المسافات اتشالت
    inputEl.value = cleaned;
    return cleaned;
}

// check the name input field 
function checkInputName() {
    const inputElement = document.getElementById('inputName')

    if (!inputElement) {
        console.warn('checkInputName: Missing #inputName or .error-msg element in DOM.');
        return false;
    }

    const nameRegex = /^[\u0621-\u064Aa-zA-Z]+(?:[\s'-][\u0621-\u064Aa-zA-Z]+)*$/;
    const inputName = delSpace(inputElement);

    if (!inputName) return showError(inputElement, 'The field is empty.');


    if (!nameRegex.test(inputName)) return showError(inputElement, 'Please enter a valid name using only letters; no numbers or symbols are allowed.')


    if (inputName.length < 2 || inputName.length > 50) return showError(inputElement, 'The name must be between 2 and 50 characters long.');

    clearError(inputElement)
    return {
        isValid: true,
        value: inputName,
    }

}

// the function use the check phone number
function checkInputPhone() {
    const inputElement = document.getElementById('phoneNumber');
    const phoneRegex = /^(?:\+20|0)?1[0125]\d{8}$/;

    // function remove space the input phone
    const phone = delSpace(inputElement);

    if (!phone) return showError(inputElement, "The field is empty.");
    if (!phoneRegex.test(phone)) return showError(inputElement, `Please enter the number correctly.`);


    clearError(inputElement)
    return {
        isValid: true,
        value: phone
    }
}

function checkInputAddrees() {
    const inputElement = document.getElementById('address');
    if (!inputElement) {
        console.warn('checkInputName: Missing #address or .error-msg element in DOM.');
        return false;
    }

    const addressRegex = /^[\u0621-\u064Aa-zA-Z0-9\s،,.\-\/#]+$/;
    const address = delSpace(inputElement);

    if (!address) return showError(inputElement, "The field is empty.");

    if (!addressRegex.test(address)) return showError(inputElement, "Check the address.");

    clearError(inputElement)
    return {
        isValid: true,
        value: address
    }
}

function checkInputNational_id() {
    const inputElement = document.getElementById('nationalId');
    if (!inputElement) return false;



    const nationalIdRegex = /^[23]\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])(?:0[1-9]|[1-7]\d|8[0-8])\d{5}$/;;
    const nationalId = delSpace(inputElement);

    if (!nationalId) return showError(inputElement, "The field is empty.");

    if (!nationalIdRegex.test(nationalId)) return showError(inputElement, "Verify the accuracy of the national ID number.");

    clearError(inputElement)
    return {
        isValid: true,
        value: nationalId
    }
}



const submitBtn = document.getElementById("submitBtn").addEventListener('click', async (e) => {
    e.preventDefault()

    // viwe the error mongoDB
    const mongoError = document.querySelector('.mongoError');

    const inputName = checkInputName()
    const phone = checkInputPhone()
    const address = checkInputAddrees()
    const nationalId = checkInputNational_id()

    if (!inputName?.isValid || !phone?.isValid || !address?.isValid || !nationalId?.isValid) return;
    try {

        const req = await fetch("http://localhost:3000/api/clients", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: inputName.value,
                phone: phone.value,
                address: address.value,
                nationalId: nationalId.value
            })
        });

        const data = await req.json();

        if (req.status === 201) {
            const form = document.getElementById('clientForm');
            form?.reset();

            mongoError.classList.add('viwe');
            mongoError.innerHTML = `
            <i class="fa-solid fa-check" style="color: rgb(99, 230, 190);"></i>
             Save.
            `   ;

            return;
        }


        if (!req.ok) {
            if (req.status === 409) {
                mongoError.classList.add('viwe')

                mongoError.innerHTML = `
                    <i class="fa-solid fa-triangle-exclamation" style="color: rgb(255, 212, 59);"></i> 
                    The client has registered before.
                `


                return;
            }
            throw new Error(data.error || data.message || `Request failed with status ${req.status}`);
        }

        mongoError.classList.remove('viwe');
        console.log(data);
    }
    catch (error) {
        console.log(error)
    }
})
