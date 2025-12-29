import Member from '../models/memberModel.js';
import { serializeMember } from '../utils/serialize.js';
import { sendError } from '../utils/response.js';

export const createMember = async (req, res) => {
  const familyId = req.body.family_id ?? req.body.familyId;
  const fullName = String(req.body.full_name ?? req.body.fullName ?? '').trim();

  if (!familyId || !fullName) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'Missing required fields: family_id, full_name');
  }

  const member = await Member.create({
    familyId,
    fullName,
    dateOfBirth: req.body.date_of_birth ?? req.body.dateOfBirth ?? null,
    dateOfDeath: req.body.date_of_death ?? req.body.dateOfDeath ?? null,
    gender: req.body.gender ?? null,
    occupation: req.body.occupation ?? null,
    address: req.body.address ?? null,
    photoUrl: req.body.photo_url ?? req.body.photoUrl ?? null,
    parentId: req.body.parent_id ?? req.body.parentId ?? null,
    orderOfBirth: req.body.order_of_birth ?? req.body.orderOfBirth ?? null,
    relationship: req.body.relationship ?? null
  });

  return res.status(201).json({
    message: 'Create member success',
    member: serializeMember(member)
  });
};

export const getMember = async (req, res) => {
  const member = req.member;

  return res.json({ member: serializeMember(member) });
};

export const updateMember = async (req, res) => {
  const memberId = req.params.id;
  const member = req.member;

  const updates = {};

  if (req.body.full_name !== undefined || req.body.fullName !== undefined) {
    const fullName = String(req.body.full_name ?? req.body.fullName ?? '').trim();
    if (!fullName) {
      return sendError(res, 400, 'VALIDATION_ERROR', 'full_name cannot be empty');
    }
    updates.fullName = fullName;
  }

  if (req.body.date_of_birth !== undefined || req.body.dateOfBirth !== undefined) {
    updates.dateOfBirth = req.body.date_of_birth ?? req.body.dateOfBirth ?? null;
  }

  if (req.body.date_of_death !== undefined || req.body.dateOfDeath !== undefined) {
    updates.dateOfDeath = req.body.date_of_death ?? req.body.dateOfDeath ?? null;
  }

  if (req.body.gender !== undefined) updates.gender = req.body.gender ?? null;
  if (req.body.occupation !== undefined) updates.occupation = req.body.occupation ?? null;
  if (req.body.address !== undefined) updates.address = req.body.address ?? null;
  if (req.body.photo_url !== undefined || req.body.photoUrl !== undefined) {
    updates.photoUrl = req.body.photo_url ?? req.body.photoUrl ?? null;
  }

  if (req.body.parent_id !== undefined || req.body.parentId !== undefined) {
    updates.parentId = req.body.parent_id ?? req.body.parentId ?? null;
  }

  if (req.body.order_of_birth !== undefined || req.body.orderOfBirth !== undefined) {
    updates.orderOfBirth = req.body.order_of_birth ?? req.body.orderOfBirth ?? null;
  }

  if (req.body.relationship !== undefined) updates.relationship = req.body.relationship ?? null;

  if (!Object.keys(updates).length) {
    return sendError(res, 400, 'VALIDATION_ERROR', 'No fields to update');
  }

  await Member.update(updates, { where: { id: memberId } });
  const updated = await Member.findByPk(memberId);
  return res.json({ message: 'Update member success', member: serializeMember(updated) });
};

export const deleteMember = async (req, res) => {
  const memberId = req.params.id;
  const member = req.member;

  await Member.destroy({ where: { id: memberId } });
  return res.json({ message: 'Delete member success' });
};
