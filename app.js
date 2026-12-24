import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import "dotenv/config";

import Client from "./models/client.js";

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

mongoose
    .connect(MONGO_URI)
    .then(() => {
        console.log(`connected to MongoDB`)

        app.listen(PORT, () => {
            console.log(`Server listening on port ${PORT}`);
        })
    })
    .catch((error) => console.error("MongoDB connection error:", error));
//  the end mongoose

app.post("/api/clients", async (req, res) => {
    try {
        const { name, phone, address, nationalId } = req.body;

        const client = new Client({
            name,
            phone,
            address,
            nationalId,
        });

        const savedClient = await client.save();

        res.status(201).json(savedClient);

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                error: "Client with this nationalId already exists",
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                error: error.message,
            });
        }

        res.status(500).json({ error: "Internal server error" });
    }
});


app.get('/api/viewClient', async (req, res) => {
    try {
        const client = await Client.find().sort({ createdAt: -1 });
        res.status(200).json(client)
    }
    catch (error) {
        console.error("Error fetching clients:", error);
        res.status(500).json({ error: "Internal server error" });
    }
})



// use the delete client with mongo
app.delete('/api/clients/:id', async (req, res) => {
    try {
        const deleted = await Client.findByIdAndDelete(req.params.id);

        if (!deleted) return res.status(404).json({ error: "Client not found" });

        return res.status(200).json({ "client": "deleted" })
    }
    catch (error) {

    }
})

app.patch("/api/clients/:id", async (req, res) => {
    try {
        const allowed = ["name", "phone", "address", "nationalId"];
        const updates = {};
        for (const key of allowed) {
            if (req.body?.[key] !== undefined) updates[key] = req.body[key];
        }

        const updated = await Client.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        );

        if (!updated) return res.status(404).json({ error: "Client not found" });
        return res.status(200).json(updated);
    } catch (error) {
        if (error.name === "CastError") return res.status(400).json({ error: "Invalid client ID" });
        if (error.code === 11000) return res.status(409).json({ error: "nationalId already exists" });
        if (error.name === "ValidationError") return res.status(400).json({ error: error.message });
        return res.status(500).json({ error: "Internal server error" });
    }
});
