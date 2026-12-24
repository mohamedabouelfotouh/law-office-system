let allClients = [];
let editModal = document.getElementById('editModal');
let cancelEditBtn = document.getElementById('cancelEditBtn')
let closeEditModal = document.getElementById('closeEditModal')


// closed the form edit
cancelEditBtn.addEventListener('click', () => editModal.setAttribute("hidden", ""))
// closed the form edit
closeEditModal.addEventListener('click', () => editModal.setAttribute("hidden", ""))

async function viewClient() {
    try {
        const response = await fetch('http://localhost:3000/api/viewClient');

        if (!response.ok) {
            let errorMessage = "Failed to fetch clients";
            try {
                const errorData = await response.json();
                errorMessage = errorData.error || errorMessage;
            } catch (_) {
                // لو الرد مش JSON نكتفي بالرسالة الافتراضية
            }
            throw new Error(errorMessage);
        }

        const clients = await response.json();

        // console.log("Clients:", clients);
        //  هنا الشنطه اللي هتاخد كل النااس
        allClients = clients

        renderClients(allClients);
    } catch (error) {
        console.error("Fetch error:", error);
    }
}

// used the function with delete the client;
async function deleteClient(client) {
    if (!confirm(`You want delete the ${client.name}؟`)) return;

    try {
        const response = await fetch(`http://localhost:3000/api/clients/${client._id}`, {
            method: "DELETE"
        })

        if (!response.ok) {
            console.log("delete failed:", response.status);
            return
        }

        allClients = allClients.filter((c) => c._id !== client._id)
        console.log("remaining:", allClients.length);
        renderClients(allClients);
    }
    catch (error) {
        console.log(error)
    }

}

function renderClients(clients) {
    console.log("render:", clients.length);
    const cont = document.querySelector('.cont');
    if (!cont) return;

    // هنا كل عناصر الصفحة اتحلوت الي array
    [...cont.children].forEach((child) => {
        if (child.tagName !== "H2" && !child.classList.contains("search-box")) {
            child.remove()
        }
    })

    const hiddenKeys = ["createdAt", "updatedAt", "__v"]


    clients.forEach(client => {
        const cord = document.createElement('div')
        cord.classList.add('cords');

        for (let key in client) {

            if (hiddenKeys.includes(key)) continue;


            const div = document.createElement("div");
            const para = document.createElement('p');
            const span = document.createElement('span')

            para.textContent = client[key];
            span.textContent = key;

            div.appendChild(span);
            div.appendChild(para)
            cord.appendChild(div)


        }

        const control = document.createElement('div');

        for (let i = 0; i < 2; i++) {
            if (i === 0) {
                const del = document.createElement('span');
                del.textContent = "delete"
                control.appendChild(del)

                del.addEventListener('click', (e) => {
                    deleteClient(client);
                })
            }

            if (i === 1) {
                const edit = document.createElement('span');
                edit.textContent = "edit";
                control.appendChild(edit);

                //  used the open the form edit 
                edit.addEventListener('click', (e) => editModal.removeAttribute("hidden"))
            }

        }

        control.classList.add('controls');
        cord.appendChild(control);

        cont.appendChild(cord);
    });
}

window.addEventListener('load', () => {
    viewClient();
});

const searchInput = document.getElementById('clientSearch');
searchInput?.addEventListener('input', (e) => {
    const term = e.target.value.trim().toLowerCase();

    if (!term) {
        renderClients(allClients);
        return;
    }

    const filtered = allClients.filter((client) => {
        const nameMatch = String(client.name ?? '').toLowerCase().includes(term);
        const idMatch = String(client.nationalId ?? '').toLowerCase().includes(term);
        return nameMatch || idMatch;
    });

    renderClients(filtered);
});




