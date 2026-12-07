const { matchedData, body } = require("express-validator");
const { OK } = require("../../constants/httpStatusCodes.js");
const { INTEGER_MAX } = require("../../constants/limits.js");
const CustomNotFoundError = require("../../errors/CustomNotFoundError.js");
const handleValidationErrors = require("../../middleware/handleValidationErrors.js");

const validateActive = [
    body("active")
        .isBoolean({ strict: true })
        .withMessage("Active solo puede ser true o false"),
];

function makeSetActive(entity, setActiveDatabaseFunction, errorMessage) {
    return [
        validateActive,
        handleValidationErrors,
        async (req, res) => {
            const idParameter = entity + "Id";
            const id = Number(req.params[idParameter]);
            if (!Number.isInteger(id) || id <= 0 || id > INTEGER_MAX) {
                throw new CustomNotFoundError(errorMessage);
            }
            const entityRow = await setActiveDatabaseFunction(
                matchedData(req),
                id,
            );
            if (!entityRow) {
                throw new CustomNotFoundError(errorMessage);
            }
            return res.status(OK).json(entityRow);
        },
    ];
}

module.exports = makeSetActive;
