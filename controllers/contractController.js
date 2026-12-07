const makeGetAll = require("./functionFactories/makeGetAll.js");
const makeGetById = require("./functionFactories/makeGetById.js");
const { body, matchedData } = require("express-validator");
const db = require("../db/queries/contractQueries.js");
const handleValidationErrors = require("../middleware/handleValidationErrors.js");
const CustomConflictError = require("../errors/CustomConflictError.js");
const CustomBadRequestError = require("../errors/CustomBadRequestError.js");
const CustomNotFoundError = require("../errors/CustomNotFoundError.js");
const { CREATED, OK } = require("../constants/httpStatusCodes.js");
const {
    FOREIGN_KEY_VIOLATION,
    UNIQUE_VIOLATION,
} = require("../constants/postgresErrorCodes.js");
const { INTEGER_MAX } = require("../constants/limits.js");
const makeSetActive = require("./functionFactories/makeSetActive.js");

const getAllContracts = makeGetAll(db.getAllContracts);
const getContractById = makeGetById(
    "contract",
    db.getContractById,
    "Contrato no encontrado",
);

const validateContract = [
    body("name")
        .isString()
        .withMessage("El nombre del contrato debe ser texto")
        .trim()
        .notEmpty()
        .withMessage("Es obligatorio escribir el nombre del contrato")
        .isLength({ max: 100 })
        .withMessage(
            "El nombre del contrato no puede superar los 100 caracteres",
        ),

    body("legal_entity_id")
        .isInt({ min: 1, max: INTEGER_MAX })
        .withMessage("Es obligatorio seleccionar una figura jurídica válida")
        .toInt(),

    body("client_id")
        .isInt({ min: 1, max: INTEGER_MAX })
        .withMessage("Es obligatorio seleccionar un cliente válido")
        .toInt(),
];

const createContract = [
    validateContract,
    handleValidationErrors,
    async (req, res) => {
        try {
            const newContract = await db.insertContract(matchedData(req));
            return res.status(CREATED).json(newContract);
        } catch (err) {
            if (err.code === FOREIGN_KEY_VIOLATION) {
                if (err.constraint === "contracts_to_legal_entity") {
                    throw new CustomBadRequestError(
                        "La figura jurídica seleccionada no existe",
                    );
                } else if (err.constraint === "contracts_to_client") {
                    throw new CustomBadRequestError(
                        "El cliente seleccionado no existe",
                    );
                }
            } else if (err.code === UNIQUE_VIOLATION) {
                throw new CustomConflictError(
                    "Ya existe un contrato con este nombre",
                );
            }
            throw err;
        }
    },
];

const editContract = [
    validateContract,
    handleValidationErrors,
    async (req, res) => {
        const id = Number(req.params.contractId);
        if (!Number.isInteger(id) || id <= 0 || id > INTEGER_MAX) {
            throw new CustomNotFoundError("Contrato no encontrado");
        }

        try {
            const updatedContract = await db.updateContract(
                matchedData(req),
                id,
            );
            if (!updatedContract) {
                throw new CustomNotFoundError("Contrato no encontrado");
            }
            return res.status(OK).json(updatedContract);
        } catch (err) {
            if (err.code === FOREIGN_KEY_VIOLATION) {
                if (err.constraint === "contracts_to_legal_entity") {
                    throw new CustomBadRequestError(
                        "La figura jurídica seleccionada no existe",
                    );
                } else if (err.constraint === "contracts_to_client") {
                    throw new CustomBadRequestError(
                        "El cliente seleccionado no existe",
                    );
                }
            } else if (err.code === UNIQUE_VIOLATION) {
                throw new CustomConflictError(
                    "Ya existe un contrato con este nombre",
                );
            }
            throw err;
        }
    },
];

const setContractActive = makeSetActive(
    "contract",
    db.updateContractActive,
    "Contrato no encontrado",
);

module.exports = {
    getAllContracts,
    getContractById,
    createContract,
    editContract,
    setContractActive,
};
