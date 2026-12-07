const makeGetAll = require("./functionFactories/makeGetAll.js");
const makeGetById = require("./functionFactories/makeGetById.js");
const { body, matchedData } = require("express-validator");
const db = require("../db/queries/productQueries.js");
const handleValidationErrors = require("../middleware/handleValidationErrors.js");
const CustomConflictError = require("../errors/CustomConflictError.js");
const CustomNotFoundError = require("../errors/CustomNotFoundError.js");
const { CREATED, OK } = require("../constants/httpStatusCodes.js");
const { INTEGER_MAX } = require("../constants/limits.js");
const { UNIQUE_VIOLATION } = require("../constants/postgresErrorCodes.js");
const makeSetActive = require("./functionFactories/makeSetActive.js");

const getAllProducts = makeGetAll(db.getAllProducts);
const getProductById = makeGetById(
    "product",
    db.getProductById,
    "Producto no encontrado",
);

const validateProduct = [
    body("name")
        .isString()
        .withMessage("El nombre del producto debe ser texto")
        .trim()
        .notEmpty()
        .withMessage("Es obligatorio escribir el nombre del producto")
        .isLength({ max: 100 })
        .withMessage(
            "El nombre del producto no puede superar los 100 caracteres",
        ),
];

const createProduct = [
    validateProduct,
    handleValidationErrors,
    async (req, res) => {
        try {
            const newProduct = await db.insertProduct(matchedData(req));
            return res.status(CREATED).json(newProduct);
        } catch (err) {
            if (err.code === UNIQUE_VIOLATION) {
                throw new CustomConflictError(
                    "Ya existe un producto con este nombre",
                );
            }
            throw err;
        }
    },
];

const editProduct = [
    validateProduct,
    handleValidationErrors,
    async (req, res) => {
        const id = Number(req.params.productId);
        if (!Number.isInteger(id) || id <= 0 || id > INTEGER_MAX) {
            throw new CustomNotFoundError("Producto no encontrado");
        }

        try {
            const updatedProduct = await db.updateProduct(matchedData(req), id);
            if (!updatedProduct) {
                throw new CustomNotFoundError("Producto no encontrado");
            }
            return res.status(OK).json(updatedProduct);
        } catch (err) {
            if (err.code === UNIQUE_VIOLATION) {
                throw new CustomConflictError(
                    "Ya existe un producto con este nombre",
                );
            }
            throw err;
        }
    },
];

const setProductActive = makeSetActive(
    "product",
    db.updateProductActive,
    "Producto no encontrado",
);

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    editProduct,
    setProductActive,
};
