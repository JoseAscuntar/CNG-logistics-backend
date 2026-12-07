const { Router } = require("express");
const {
    getAllSupplierPresentations,
    getSupplierPresentationById,
    createSupplierPresentation,
    editSupplierPresentation,
    setSupplierPresentationActive,
} = require("../controllers/supplierPresentationController.js");

const supplierPresentationRouter = Router();

supplierPresentationRouter.get("/", getAllSupplierPresentations);
supplierPresentationRouter.get(
    "/:supplierPresentationId",
    getSupplierPresentationById,
);
supplierPresentationRouter.post("/", createSupplierPresentation);
supplierPresentationRouter.put(
    "/:supplierPresentationId",
    editSupplierPresentation,
);
supplierPresentationRouter.put(
    "/:supplierPresentationId/active",
    setSupplierPresentationActive,
);

module.exports = supplierPresentationRouter;
