const { Router } = require("express");
const {
    getAllClients,
    getClientById,
    createClient,
    editClient,
    setClientActive,
} = require("../controllers/clientController.js");

const clientRouter = Router();

clientRouter.get("/", getAllClients);
clientRouter.get("/:clientId", getClientById);
clientRouter.post("/", createClient);
clientRouter.put("/:clientId", editClient);
clientRouter.put("/:clientId/active", setClientActive);

module.exports = clientRouter;
