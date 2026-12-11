const pool = require("../pool.js");

async function getContractById(id) {
    const { rows } = await pool.query("SELECT * FROM contracts WHERE id = $1", [
        id,
    ]);
    return rows[0];
}

async function getAllContracts() {
    const { rows } = await pool.query(
        `
        SELECT contracts.*
        FROM contracts
            JOIN legal_entities ON legal_entity_id = legal_entities.id
            JOIN clients ON client_id = clients.id
        WHERE contracts.active = TRUE
            AND legal_entities.active = TRUE
            AND clients.active = TRUE;
        `,
    );
    return rows;
}

async function insertContract({ name, legal_entity_id, client_id }) {
    const { rows } = await pool.query(
        `
        INSERT INTO contracts (name, legal_entity_id, client_id)
        VALUES ($1, $2, $3)
        RETURNING *;
        `,
        [name, legal_entity_id, client_id],
    );
    return rows[0];
}

async function updateContract({ name, legal_entity_id, client_id }, id) {
    const { rows } = await pool.query(
        `
        UPDATE contracts
        SET (name, legal_entity_id, client_id) = ($1, $2, $3)
        WHERE id = $4
        RETURNING *;
        `,
        [name, legal_entity_id, client_id, id],
    );
    return rows[0];
}

async function updateContractActive({ active }, id) {
    const { rows } = await pool.query(
        `
        UPDATE contracts 
        SET active = $1
        WHERE id = $2
        RETURNING *;
        `,
        [active, id],
    );
    return rows[0];
}

module.exports = {
    getContractById,
    getAllContracts,
    insertContract,
    updateContract,
    updateContractActive,
};
