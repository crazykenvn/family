import { Op } from 'sequelize';
import AdminUnit from '../models/adminUnitModel.js';
import AdminUnitMerge from '../models/adminUnitMergeModel.js';
import { sendError } from '../utils/response.js';

const serializeAdminUnit = (unit) => {
  const data = unit?.get ? unit.get({ plain: true }) : unit;
  return {
    id: data.id,
    code: data.code,
    name: data.name,
    type: data.type,
    parent_id: data.parentId,
    valid_from: data.validFrom,
    valid_to: data.validTo,
    status: data.status,
    created_at: data.createdAt,
    updated_at: data.updatedAt
  };
};

export const listAdminUnits = async (req, res) => {
  const type = req.query.type;
  const parentId = req.query.parent_id ?? req.query.parentId;
  const status = req.query.status || 'active';
  const q = String(req.query.q || '').trim();

  const where = {};
  if (type) where.type = type;
  if (parentId) where.parentId = parentId;
  if (status) where.status = status;
  if (q) where.name = { [Op.like]: `%${q}%` };

  const units = await AdminUnit.findAll({ where, order: [['name', 'ASC']] });
  return res.json({ units: units.map(serializeAdminUnit) });
};

export const getAdminUnit = async (req, res) => {
  const unit = await AdminUnit.findByPk(req.params.id);
  if (!unit) return sendError(res, 404, 'NOT_FOUND', 'Unit not found');
  return res.json({ unit: serializeAdminUnit(unit) });
};

export const resolveMerge = async (req, res) => {
  const fromUnitId = req.query.from_unit_id ?? req.query.fromUnitId;
  if (!fromUnitId) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Missing from_unit_id');
  }

  const visited = new Set();
  let current = String(fromUnitId);
  let lastMerge = null;

  while (current && !visited.has(current)) {
    visited.add(current);
    const merge = await AdminUnitMerge.findOne({
      where: { fromUnitId: current },
      order: [['effectiveDate', 'DESC'], ['createdAt', 'DESC']]
    });
    if (!merge) break;
    lastMerge = merge;
    current = merge.toUnitId;
  }

  if (!lastMerge) {
    return res.json({ resolved: false, from_unit_id: fromUnitId });
  }

  return res.json({
    resolved: true,
    from_unit_id: fromUnitId,
    to_unit_id: lastMerge.toUnitId,
    relation_type: lastMerge.relationType,
    effective_date: lastMerge.effectiveDate
  });
};
