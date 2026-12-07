const makeGetAll = require("./functionFactories/makeGetAll.js");
const makeGetById = require("./functionFactories/makeGetById.js");
const { body, matchedData } = require("express-validator");
const db = require("../db/queries/supplierPresentationQueries.js");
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

const getAllSupplierPresentations = makeGetAll(db.getAllSupplierPresentations);
const getSupplierPresentationById = makeGetById(
    "supplierPresentation",
    db.getSupplierPresentationById,
    "Precio de compra no encontrado",
);

const validateSupplierPresentationCreate = [
    body("supplier_id")
        .isInt({ min: 1, max: INTEGER_MAX })
        .withMessage("Es obligatorio seleccionar un proveedor válido")
        .toInt(),

    body("presentation_id")
        .isInt({ min: 1, max: INTEGER_MAX })
        .withMessage("Es obligatorio seleccionar una presentación válida")
        .toInt(),

    body("buying_price")
        .isInt({ min: 1, max: INTEGER_MAX })
        .withMessage("Es obligatorio escribir un precio de compra válido")
        .toInt(),
];

const createSupplierPresentation = [
    validateSupplierPresentationCreate,
    handleValidationErrors,
    async (req, res) => {
        try {
            const newSupplierPresentation = await db.insertSupplierPresentation(
                matchedData(req),
            );
            return res.status(CREATED).json(newSupplierPresentation);
        } catch (err) {
            if (err.code === FOREIGN_KEY_VIOLATION) {
                if (err.constraint === "supplier_presentations_to_supplier") {
                    throw new CustomBadRequestError(
                        "El proveedor seleccionado no existe",
                    );
                } else if (
                    err.constraint === "supplier_presentations_to_presentation"
                ) {
                    throw new CustomBadRequestError(
                        "La presentación seleccionada no existe",
                    );
                }
            } else if (err.code === UNIQUE_VIOLATION) {
                throw new CustomConflictError(
                    "Ya existe un valor para el precio de compra de este proveedor para esta presentación",
                );
            }
            throw err;
        }
    },
];

const validateSupplierPresentationEdit = [
    body("buying_price")
        .isInt({ min: 1, max: INTEGER_MAX })
        .withMessage("Es obligatorio escribir un precio de compra válido")
        .toInt(),
];

const editSupplierPresentation = [
    validateSupplierPresentationEdit,
    handleValidationErrors,
    async (req, res) => {
        const id = Number(req.params.supplierPresentationId);
        if (!Number.isInteger(id) || id <= 0 || id > INTEGER_MAX) {
            throw new CustomNotFoundError("Precio de compra no encontrado");
        }

        const updatedSupplierPresentation = await db.updateSupplierPresentation(
            matchedData(req),
            id,
        );
        if (!updatedSupplierPresentation) {
            throw new CustomNotFoundError("Precio de compra no encontrado");
        }
        return res.status(OK).json(updatedSupplierPresentation);
    },
];

const setSupplierPresentationActive = makeSetActive(
    "supplierPresentation",
    db.updateSupplierPresentationActive,
    "Precio de compra no encontrado",
);

module.exports = {
    getAllSupplierPresentations,
    getSupplierPresentationById,
    createSupplierPresentation,
    editSupplierPresentation,
    setSupplierPresentationActive,
};
