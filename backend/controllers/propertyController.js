// Property controller with Neon PostgreSQL
const { query, isConfigured } = require('../config/db');
const { uploadImage } = require('../services/imageService');
const fs = require('fs');
const path = require('path');

const formatProperty = (row) => ({
  id: String(row.id),
  ...(row.data || {}),
  images: row.images || [],
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

exports.getProperties = async (req, res) => {
  try {
    if (!isConfigured()) return res.status(503).json({ error: 'PostgreSQL not initialized' });
    const result = await query('SELECT id, data, images, created_at, updated_at FROM properties ORDER BY created_at DESC');
    res.json(result.rows.map(formatProperty));
  } catch (error) {
    console.error('Error fetching properties:', error);
    res.status(500).json({ error: 'Failed to fetch properties' });
  }
};

exports.getPropertyById = async (req, res) => {
  try {
    if (!isConfigured()) return res.status(503).json({ error: 'PostgreSQL not initialized' });
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(404).json({ error: 'Property not found' });
    }
    const result = await query('SELECT id, data, images, created_at, updated_at FROM properties WHERE id = $1 LIMIT 1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }
    res.json(formatProperty(result.rows[0]));
  } catch (error) {
    console.error('Error fetching property:', error);
    res.status(500).json({ error: 'Failed to fetch property' });
  }
};

exports.createProperty = async (req, res) => {
  try {
    if (!isConfigured()) return res.status(503).json({ error: 'PostgreSQL not initialized' });
    const propertyData = { ...req.body };

    // Parse stringified JSON fields from FormData
    ['amenities', 'customCharges', 'images'].forEach((field) => {
      if (typeof propertyData[field] === 'string') {
        try {
          propertyData[field] = JSON.parse(propertyData[field]);
        } catch (e) {
          console.warn(`Failed to parse ${field}:`, e);
        }
      }
    });

    const imageUrls = Array.isArray(propertyData.images) ? [...propertyData.images] : [];

    if (req.files && req.files.length > 0) {
      const os = require('os');
      for (const file of req.files) {
        const tempDir = os.tmpdir();
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
        const tempPath = path.join(tempDir, uniqueName);
        fs.writeFileSync(tempPath, file.buffer);
        const uploadResult = await uploadImage(tempPath, 'properties');
        fs.unlinkSync(tempPath);
        imageUrls.push(uploadResult.url);
      }
    }

    delete propertyData.images;

    const result = await query(
      `INSERT INTO properties (data, images)
       VALUES ($1::jsonb, $2::jsonb)
       RETURNING id, data, images, created_at, updated_at`,
      [JSON.stringify(propertyData), JSON.stringify(imageUrls)]
    );

    res.status(201).json(formatProperty(result.rows[0]));
  } catch (error) {
    console.error('Error creating property:', error);
    res.status(500).json({ error: 'Failed to create property' });
  }
};

exports.updateProperty = async (req, res) => {
  try {
    if (!isConfigured()) return res.status(503).json({ error: 'PostgreSQL not initialized' });
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(404).json({ error: 'Property not found' });
    }

    const updateFields = { ...req.body };
    const hasImages = Array.isArray(updateFields.images);
    const imagesValue = hasImages ? updateFields.images : null;
    delete updateFields.images;

    const result = hasImages
      ? await query(
          `UPDATE properties
           SET data = data || $1::jsonb, images = $2::jsonb, updated_at = NOW()
           WHERE id = $3
           RETURNING id, data, images, created_at, updated_at`,
          [JSON.stringify(updateFields), JSON.stringify(imagesValue), id]
        )
      : await query(
          `UPDATE properties
           SET data = data || $1::jsonb, updated_at = NOW()
           WHERE id = $2
           RETURNING id, data, images, created_at, updated_at`,
          [JSON.stringify(updateFields), id]
        );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }
    res.json(formatProperty(result.rows[0]));
  } catch (error) {
    console.error('Error updating property:', error);
    res.status(500).json({ error: 'Failed to update property' });
  }
};

exports.deleteProperty = async (req, res) => {
  try {
    if (!isConfigured()) return res.status(503).json({ error: 'PostgreSQL not initialized' });
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(404).json({ error: 'Property not found' });
    }
    await query('DELETE FROM properties WHERE id = $1', [id]);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting property:', error);
    res.status(500).json({ error: 'Failed to delete property' });
  }
};
