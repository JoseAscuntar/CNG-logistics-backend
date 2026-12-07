const makeGetAll = require("./functionFactories/makeGetAll.js");
const makeGetById = require("./functionFactories/makeGetById.js");
const { body, matchedData } = require("express-validator");
const db = require("../db/queries/presentationQueries.js");
const handleValidationErrors = require("../middleware/handleValidationErrors.js");
const CustomConflictError = require("../errors/CustomConflictError.js");
const CustomBadRequestError = require("../errors/CustomBadRequestError.js");
const CustomNotFoundError = require("../errors/CustomNotFoundError.js");
const { INTEGER_MAX } = require("../constants/limits.js");
const { CREATED, OK } = require("../constants/httpStatusCodes.js");
const {
    FOREIGN_KEY_VIOLATION,
    UNIQUE_VIOLATION,
} = require("../constants/postgresErrorCodes.js");
const makeSetActive = require("./functionFactories/makeSetActive.js");

const getAllPresentations = makeGetAll(db.getAllPresentations);
const getPresentationById = makeGetById(
    "presentation",
    db.getPresentationById,
    "Presentación no encontrada",
);

const validatePresentation = [
    body("product_id")
        .isInt({ min: 1, max: INTEGER_MAX })
        .withMessage("Es obligatorio seleccionar un producto válido")
        .toInt(),

    body("amount")
        .trim()
        .notEmpty()
        .withMessage(
            "Es obligatorio escribir la cantidad de producto para esta presentación",
        )
        .bail()
        .isInt({ min: 1, max: INTEGER_MAX })
        .withMessage(
            "La cantidad de producto para esta presentación debe ser válida (un entero positivo)",
        )
        .toInt(),

    body("unit_id")
        .isInt({ min: 1, max: INTEGER_MAX })
        .withMessage("Es obligatorio seleccionar una unidad válida")
        .toInt(),
];

const createPresentation = [
    validatePresentation,
    handleValidationErrors,
    async (req, res) => {
        try {
            const newPresentation = await db.insertPresentation(
                matchedData(req),
            );
            return res.status(CREATED).json(newPresentation);
        } catch (err) {
            if (err.code === FOREIGN_KEY_VIOLATION) {
                if (err.constraint === "presentations_to_product") {
                    throw new CustomBadRequestError(
                        "El producto seleccionado no existe",
                    );
                } else if (err.constraint === "presentations_to_unit") {
                    throw new CustomBadRequestError(
                        "La unidad seleccionada no existe",
                    );
                }
            } else if (err.code === UNIQUE_VIOLATION) {
                throw new CustomConflictError("Ya existe esta presentación");
            }
            throw err;
        }
    },
];

const editPresentation = [
    validatePresentation,
    handleValidationErrors,
    async (req, res) => {
        const id = Number(req.params.presentationId);
        if (!Number.isInteger(id) || id <= 0 || id > INTEGER_MAX) {
            throw new CustomNotFoundError("Presentación no encontrada");
        }

        try {
            const updatedPresentation = await db.updatePresentation(
                matchedData(req),
                id,
            );
            if (!updatedPresentation) {
                throw new CustomNotFoundError("Presentación no encontrada");
            }
            return res.status(OK).json(updatedPresentation);
        } catch (err) {
            if (err.code === FOREIGN_KEY_VIOLATION) {
                if (err.constraint === "presentations_to_product") {
                    throw new CustomBadRequestError(
                        "El producto seleccionado no existe",
                    );
                } else if (err.constraint === "presentations_to_unit") {
                    throw new CustomBadRequestError(
                        "La unidad seleccionada no existe",
                    );
                }
            } else if (err.code === UNIQUE_VIOLATION) {
                throw new CustomConflictError("Ya existe esta presentación");
            }
            throw err;
        }
    },
];

const setPresentationActive = makeSetActive(
    "presentation",
    db.updatePresentationActive,
    "Presentación no encontrada",
);

module.exports = {
    getAllPresentations,
    getPresentationById,
    createPresentation,
    editPresentation,
    setPresentationActive,
};
