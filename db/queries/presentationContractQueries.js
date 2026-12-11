const pool = require("../pool.js");

async function getPresentationContractById(id) {
    const { rows } = await pool.query(
        "SELECT * FROM presentation_contracts WHERE id = $1",
        [id],
    );
    return rows[0];
}

async function getAllPresentationContracts() {
    const { rows } = await pool.query(
        `
        SELECT presentation_contracts.*
        FROM presentation_contracts
            JOIN presentations ON presentation_id = presentations.id
            JOIN products ON presentations.product_id = products.id
            JOIN units ON presentations.unit_id = units.id
            JOIN contracts ON contract_id = contracts.id
            JOIN legal_entities ON contracts.legal_entity_id = legal_entities.id
            JOIN clients ON contracts.client_id = clients.id
        WHERE presentation_contracts.active = TRUE
            AND presentations.active = TRUE
            AND products.active = TRUE
            AND units.active = TRUE
            AND contracts.active = TRUE
            AND legal_entities.active = TRUE
            AND clients.active = TRUE;
        `,
    );
    return rows;
}

async function insertPresentationContract({
    presentation_id,
    contract_id,
    selling_price,
}) {
    const { rows } = await pool.query(
        `
        INSERT INTO presentation_contracts (presentation_id, contract_id, selling_price)
        VALUES ($1, $2, $3)
        RETURNING *;
        `,
        [presentation_id, contract_id, selling_price],
    );
    return rows[0];
}

async function updatePresentationContract({ selling_price }, id) {
    const { rows } = await pool.query(
        `
        UPDATE presentation_contracts 
        SET selling_price = $1
        WHERE id = $2
        RETURNING *;
        `,
        [selling_price, id],
    );
    return rows[0];
}

async function updatePresentationContractActive({ active }, id) {
    const { rows } = await pool.query(
        `
        UPDATE presentation_contracts
        SET active = $1
        WHERE id = $2
        RETURNING *;
        `,
        [active, id],
    );
    return rows[0];
}

module.exports = {
    getPresentationContractById,
    getAllPresentationContracts,
    insertPresentationContract,
    updatePresentationContract,
    updatePresentationContractActive,
};
