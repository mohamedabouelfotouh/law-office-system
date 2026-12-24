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
    const deleted = await Client.findByIdAndDelete(req.params.id);

    res.json({
        "client": "deleted"
    })
})

app.patch(`/api/clients/:id`, async (req, res) => {
    try {
        const { name, phone, address, nationalId } = req.body ?? {};

        const update = await Client.findByIdAndUpdate(
            req.params.id,
            { name, phone, address, nationalId },
            { returnDocument: "after", runValidators: true }
        )


        if (!update) {
            res.status(404).json({ error: "Client not found" })
        }

        res.status(200).json(update);
    }
    catch (error) {
        res.status(500).json({ error: "Internal server error" })
    }

})