// Tenant controller with Neon PostgreSQL
const { query, isConfigured } = require('../config/db');

const formatTenant = (row) => ({
  id: String(row.id),
  propertyId: row.property_id,
  ...(row.data || {}),
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

exports.getTenants = async (req, res) => {
  try {
    if (!isConfigured()) return res.status(503).json({ error: 'PostgreSQL not initialized' });
    const result = await query(
      'SELECT id, property_id, data, created_at, updated_at FROM tenants WHERE property_id = $1 ORDER BY created_at DESC',
      [String(req.params.propertyId)]
    );
    res.json(result.rows.map(formatTenant));
  } catch (error) {
    console.error('Error fetching tenants:', error);
    res.status(500).json({ error: 'Failed to fetch tenants' });
  }
};

exports.getTenant = async (req, res) => {
  try {
    if (!isConfigured()) return res.status(503).json({ error: 'PostgreSQL not initialized' });
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(404).json({ error: 'Tenant not found' });

    const result = await query(
      'SELECT id, property_id, data, created_at, updated_at FROM tenants WHERE id = $1 LIMIT 1',
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Tenant not found' });
    res.json(formatTenant(result.rows[0]));
  } catch (error) {
    console.error('Error fetching tenant:', error);
    res.status(500).json({ error: 'Failed to fetch tenant' });
  }
};

exports.updateTenant = async (req, res) => {
  try {
    if (!isConfigured()) return res.status(503).json({ error: 'PostgreSQL not initialized' });
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(404).json({ error: 'Tenant not found' });

    const updateFields = { ...req.body };
    const propertyId = updateFields.propertyId !== undefined ? String(updateFields.propertyId) : null;
    delete updateFields.propertyId;

    const result = propertyId !== null
      ? await query(
          `UPDATE tenants
           SET property_id = $1, data = data || $2::jsonb, updated_at = NOW()
           WHERE id = $3
           RETURNING id, property_id, data, created_at, updated_at`,
          [propertyId, JSON.stringify(updateFields), id]
        )
      : await query(
          `UPDATE tenants
           SET data = data || $1::jsonb, updated_at = NOW()
           WHERE id = $2
           RETURNING id, property_id, data, created_at, updated_at`,
          [JSON.stringify(updateFields), id]
        );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Tenant not found' });
    res.json(formatTenant(result.rows[0]));
  } catch (error) {
    console.error('Error updating tenant:', error);
    res.status(500).json({ error: 'Failed to update tenant' });
  }
};
