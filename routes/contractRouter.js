const { Router } = require("express");
const {
    getAllContracts,
    getContractById,
    createContract,
    editContract,
    setContractActive,
} = require("../controllers/contractController");

const contractRouter = Router();

contractRouter.get("/", getAllContracts);
contractRouter.get("/:contractId", getContractById);
contractRouter.post("/", createContract);
contractRouter.put("/:contractId", editContract);
contractRouter.put("/:contractId/active", setContractActive);

module.exports = contractRouter;
