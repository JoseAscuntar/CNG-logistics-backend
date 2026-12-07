const makeGetAll = require("./functionFactories/makeGetAll.js");
const makeGetById = require("./functionFactories/makeGetById.js");
const { body, matchedData } = require("express-validator");
const db = require("../db/queries/presentationContractQueries.js");
const handleValidationErrors = require("../middleware/handleValidationErrors.js");
const CustomConflictError = require("../errors/CustomConflictError.js");
const CustomBadRequestError = require("../errors/CustomBadRequestError.js");
const CustomNotFoundError = require("../errors/CustomNotFoundError.js");
const { CREATED, OK } = require("../constants/httpStatusCodes.js");
const { INTEGER_MAX } = require("../constants/limits.js");
const {
    UNIQUE_VIOLATION,
    FOREIGN_KEY_VIOLATION,
} = require("../constants/postgresErrorCodes.js");
const makeSetActive = require("./functionFactories/makeSetActive.js");

const getAllPresentationContracts = makeGetAll(db.getAllPresentationContracts);
const getPresentationContractById = makeGetById(
    "presentationContract",
    db.getPresentationContractById,
    "Precio de venta no encontrado",
);

const validatePresentationContractCreate = [
    body("presentation_id")
        .isInt({ min: 1, max: INTEGER_MAX })
        .withMessage("Es obligatorio seleccionar una presentación válida")
        .toInt(),

    body("contract_id")
        .isInt({ min: 1, max: INTEGER_MAX })
        .withMessage("Es obligatorio seleccionar un contrato válido")
        .toInt(),

    body("selling_price")
        .isInt({ min: 1, max: INTEGER_MAX })
        .withMessage("Es obligatorio escribir un precio de venta válido")
        .toInt(),
];

const createPresentationContract = [
    validatePresentationContractCreate,
    handleValidationErrors,
    async (req, res) => {
        try {
            const newPresentationContract = await db.insertPresentationContract(
                matchedData(req),
            );
            return res.status(CREATED).json(newPresentationContract);
        } catch (err) {
            if (err.code === FOREIGN_KEY_VIOLATION) {
                if (
                    err.constraint === "presentation_contracts_to_presentation"
                ) {
                    throw new CustomBadRequestError(
                        "La presentación seleccionada no existe",
                    );
                } else if (
                    err.constraint === "presentation_contracts_to_contract"
                ) {
                    throw new CustomBadRequestError(
                        "El contrato seleccionado no existe",
                    );
                }
            } else if (err.code === UNIQUE_VIOLATION) {
                throw new CustomConflictError(
                    "Ya existe un valor para el precio de venta de esta presentación en este contrato",
                );
            }
            throw err;
        }
    },
];

const validatePresentationContractEdit = [
    body("selling_price")
        .isInt({ min: 1, max: INTEGER_MAX })
        .withMessage("Es obligatorio escribir un precio de venta válido")
        .toInt(),
];

const editPresentationContract = [
    validatePresentationContractEdit,
    handleValidationErrors,
    async (req, res) => {
        const id = Number(req.params.presentationContractId);
        if (!Number.isInteger(id) || id <= 0 || id > INTEGER_MAX) {
            throw new CustomNotFoundError("Precio de venta no encontrado");
        }

        const updatedPresentationContract = await db.updatePresentationContract(
            matchedData(req),
            id,
        );
        if (!updatedPresentationContract) {
            throw new CustomNotFoundError("Precio de venta no encontrado");
        }
        return res.status(OK).json(updatedPresentationContract);
    },
];

const setPresentationContractActive = makeSetActive(
    "presentationContract",
    db.updatePresentationContractActive,
    "Precio de venta no encontrado",
);

module.exports = {
    getAllPresentationContracts,
    getPresentationContractById,
    createPresentationContract,
    editPresentationContract,
    setPresentationContractActive,
};
