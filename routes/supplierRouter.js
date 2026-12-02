const { Router } = require("express");
const {
    getAllSuppliers,
    getSupplierById,
    createSupplier,
    editSupplier,
    setSupplierActive,
} = require("../controllers/supplierController.js");

const supplierRouter = Router();

supplierRouter.get("/", getAllSuppliers);
supplierRouter.get("/:supplierId", getSupplierById);
supplierRouter.post("/", createSupplier);
supplierRouter.put("/:supplierId", editSupplier);
supplierRouter.put("/:supplierId/active", setSupplierActive);

module.exports = supplierRouter;
