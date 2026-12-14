async function viewClient() {
    try {
        const response = await fetch('http://localhost:3000/api/viewClient')
        const clients = await response.json()
        if (!response.ok) {
            throw new Error(clients.error || "Failed to fetch clients");
        }

        console.log("All clients:", clients);
    } catch (error) {
        console.error("Fetch error:", error);
    }
}

viewClient()