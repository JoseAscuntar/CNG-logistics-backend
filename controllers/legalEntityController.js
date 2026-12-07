const makeGetAll = require("./functionFactories/makeGetAll.js");
const makeGetById = require("./functionFactories/makeGetById.js");
const { body, matchedData } = require("express-validator");
const db = require("../db/queries/legalEntityQueries.js");
const handleValidationErrors = require("../middleware/handleValidationErrors.js");
const CustomConflictError = require("../errors/CustomConflictError.js");
const CustomNotFoundError = require("../errors/CustomNotFoundError.js");
const { CREATED, OK } = require("../constants/httpStatusCodes.js");
const { UNIQUE_VIOLATION } = require("../constants/postgresErrorCodes.js");
const { INTEGER_MAX } = require("../constants/limits.js");
const makeSetActive = require("./functionFactories/makeSetActive.js");

const getAllLegalEntities = makeGetAll(db.getAllLegalEntities);
const getLegalEntityById = makeGetById(
    "legalEntity",
    db.getLegalEntityById,
    "Figura jurídica no encontrada",
);

const validateLegalEntity = [
    body("name")
        .isString()
        .withMessage("El nombre de la figura jurídica debe ser texto")
        .trim()
        .notEmpty()
        .withMessage("Es obligatorio escribir el nombre de la figura jurídica")
        .isLength({ max: 100 })
        .withMessage(
            "El nombre de la figura jurídica no puede superar los 100 caracteres",
        ),

    body("nit")
        .isString()
        .withMessage("El NIT de la figura jurídica debe ser texto")
        .trim()
        .notEmpty()
        .withMessage("Es obligatorio escribir el NIT de la figura jurídica")
        .isLength({ max: 20 })
        .withMessage(
            "El NIT de la figura jurídica no puede superar los 20 caracteres",
        ),
];

const createLegalEntity = [
    validateLegalEntity,
    handleValidationErrors,
    async (req, res) => {
        try {
            const newLegalEntity = await db.insertLegalEntity(matchedData(req));
            return res.status(CREATED).json(newLegalEntity);
        } catch (err) {
            if (err.code === UNIQUE_VIOLATION) {
                throw new CustomConflictError(
                    "Ya existe una figura jurídica con este NIT",
                );
            }
            throw err;
        }
    },
];

const editLegalEntity = [
    validateLegalEntity,
    handleValidationErrors,
    async (req, res) => {
        const id = Number(req.params.legalEntityId);
        if (!Number.isInteger(id) || id <= 0 || id > INTEGER_MAX) {
            throw new CustomNotFoundError("Figura jurídica no encontrada");
        }

        try {
            const updatedLegalEntity = await db.updateLegalEntity(
                matchedData(req),
                id,
            );
            if (!updatedLegalEntity) {
                throw new CustomNotFoundError("Figura jurídica no encontrada");
            }
            return res.status(OK).json(updatedLegalEntity);
        } catch (err) {
            if (err.code === UNIQUE_VIOLATION) {
                throw new CustomConflictError(
                    "Ya existe una figura jurídica con este NIT",
                );
            }
            throw err;
        }
    },
];

const setLegalEntityActive = makeSetActive(
    "legalEntity",
    db.updateLegalEntityActive,
    "Figura jurídica no encontrada",
);

module.exports = {
    getAllLegalEntities,
    getLegalEntityById,
    createLegalEntity,
    editLegalEntity,
    setLegalEntityActive,
};
