const { Router } = require("express");
const {
    getAllLegalEntities,
    getLegalEntityById,
    createLegalEntity,
    editLegalEntity,
    setLegalEntityActive,
} = require("../controllers/legalEntityController.js");

const legalEntityRouter = Router();

legalEntityRouter.get("/", getAllLegalEntities);
legalEntityRouter.get("/:legalEntityId", getLegalEntityById);
legalEntityRouter.post("/", createLegalEntity);
legalEntityRouter.put("/:legalEntityId", editLegalEntity);
legalEntityRouter.put("/:legalEntityId/active", setLegalEntityActive);

module.exports = legalEntityRouter;
