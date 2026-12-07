const { Router } = require("express");
const {
    getAllUnits,
    getUnitById,
    createUnit,
    editUnit,
    setUnitActive,
} = require("../controllers/unitController.js");

const unitRouter = Router();

unitRouter.get("/", getAllUnits);
unitRouter.get("/:unitId", getUnitById);
unitRouter.post("/", createUnit);
unitRouter.put("/:unitId", editUnit);
unitRouter.put("/:unitId/active", setUnitActive);

module.exports = unitRouter;
