const { validationResult } = require("express-validator");
const { BAD_REQUEST } = require("../constants/httpStatusCodes.js");

function handleValidationErrors(req, res, next) {
    const result = validationResult(req);
    if (!result.isEmpty()) {
        res.status(BAD_REQUEST).json({
            message: "Los datos enviados no son válidos",
            errors: result.array(),
        });
    } else {
        next();
    }
}

module.exports = handleValidationErrors;
