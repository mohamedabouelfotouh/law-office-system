function renderClients(clients) {
    const cont = document.querySelector('.cont');
    if (!cont) return;

    // هنا كل عناصر الصفحة اتحلوت الي array
    [...cont.children].forEach((child) => {
        if (child.tagName !== "H2") {
            child.remove()
        }
    })

    const hiddenKeys = ["_id", "createdAt", "updatedAt", "__v"]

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
            }

            if (i === 1) {
                const edit = document.createElement('span');
                edit.textContent = "edit";
                control.appendChild(edit);
            }

        }

        control.classList.add('controls');
        cord.appendChild(control);

        cont.appendChild(cord);
        console.log(client.name)
    });
}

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

        // هنا ضيف كود عرض البيانات في الصفحة (مثلاً تحديث جدول أو قائمة)
        renderClients(clients);
    } catch (error) {
        console.error("Fetch error:", error);
    }
}




window.addEventListener('load', () => {
    viewClient();
});