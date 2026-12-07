const { Router } = require("express");
const {
    getAllPresentationContracts,
    getPresentationContractById,
    createPresentationContract,
    editPresentationContract,
    setPresentationContractActive,
} = require("../controllers/presentationContractController.js");

const presentationContractRouter = Router();

presentationContractRouter.get("/", getAllPresentationContracts);
presentationContractRouter.get(
    "/:presentationContractId",
    getPresentationContractById,
);
presentationContractRouter.post("/", createPresentationContract);
presentationContractRouter.put(
    "/:presentationContractId",
    editPresentationContract,
);
presentationContractRouter.put(
    "/:presentationContractId/active",
    setPresentationContractActive,
);

module.exports = presentationContractRouter;
