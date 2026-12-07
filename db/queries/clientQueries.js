const pool = require("../pool.js");

async function getClientById(id) {
    const { rows } = await pool.query("SELECT * FROM clients WHERE id = $1", [
        id,
    ]);
    return rows[0];
}

async function getAllClients() {
    const { rows } = await pool.query(
        "SELECT * FROM clients WHERE active = TRUE",
    );
    return rows;
}

async function insertClient({
    name,
    nit,
    contact,
    address,
    telephone,
    city,
    email,
    replenishment_percentage,
}) {
    const { rows } = await pool.query(
        `
        INSERT INTO clients (name, nit, contact, address, telephone, city, email, replenishment_percentage)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *;
        `,
        [
            name,
            nit,
            contact,
            address,
            telephone,
            city,
            email,
            replenishment_percentage,
        ],
    );
    return rows[0];
}

async function updateClient(
    {
        name,
        nit,
        contact,
        address,
        telephone,
        city,
        email,
        replenishment_percentage,
    },
    id,
) {
    const { rows } = await pool.query(
        `
        UPDATE clients
        SET (name, nit, contact, address, telephone, city, email, replenishment_percentage) = ($1, $2, $3, $4, $5, $6, $7, $8)
        WHERE id = $9
        RETURNING *;
        `,
        [
            name,
            nit,
            contact,
            address,
            telephone,
            city,
            email,
            replenishment_percentage,
            id,
        ],
    );
    return rows[0];
}

async function updateClientActive({ active }, id) {
    const { rows } = await pool.query(
        `
        UPDATE clients 
        SET active = $1
        WHERE id = $2
        RETURNING *;
        `,
        [active, id],
    );
    return rows[0];
}

module.exports = {
    getClientById,
    getAllClients,
    insertClient,
    updateClient,
    updateClientActive,
};
