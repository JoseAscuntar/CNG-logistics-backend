const { Router } = require("express");
const {
    getAllPresentations,
    getPresentationById,
    createPresentation,
    editPresentation,
    setPresentationActive,
} = require("../controllers/presentationController.js");

const presentationRouter = Router();

presentationRouter.get("/", getAllPresentations);
presentationRouter.get("/:presentationId", getPresentationById);
presentationRouter.post("/", createPresentation);
presentationRouter.put("/:presentationId", editPresentation);
presentationRouter.put("/:presentationId/active", setPresentationActive);

module.exports = presentationRouter;
