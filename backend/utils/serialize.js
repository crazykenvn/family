export const serializeUser = (user) => {
  const data = user?.get ? user.get({ plain: true }) : user;
  if (!data) return null;

  return {
    id: data.id,
    username: data.username,
    email: data.email,
    full_name: data.fullName,
    avatar_url: data.avatarUrl,
    email_verified_at: data.emailVerifiedAt,
    created_at: data.createdAt,
    updated_at: data.updatedAt
  };
};

export const serializeFamily = (family) => {
  const data = family?.get ? family.get({ plain: true }) : family;
  if (!data) return null;

  return {
    id: data.id,
    user_id: data.userId,
    family_name: data.familyName,
    address: data.address,
    province_id: data.provinceId,
    commune_id: data.communeId,
    legacy_province_id: data.legacyProvinceId,
    legacy_district_id: data.legacyDistrictId,
    legacy_commune_id: data.legacyCommuneId,
    is_public: data.isPublic,
    created_at: data.createdAt,
    updated_at: data.updatedAt
  };
};

export const serializeMember = (member) => {
  const data = member?.get ? member.get({ plain: true }) : member;
  if (!data) return null;

  return {
    id: data.id,
    family_id: data.familyId,
    full_name: data.fullName,
    date_of_birth: data.dateOfBirth,
    date_of_death: data.dateOfDeath,
    gender: data.gender,
    occupation: data.occupation,
    address: data.address,
    photo_url: data.photoUrl,
    parent_id: data.parentId,
    order_of_birth: data.orderOfBirth,
    relationship: data.relationship,
    created_at: data.createdAt,
    updated_at: data.updatedAt
  };
};

export const serializePermission = (permission) => {
  const data = permission?.get ? permission.get({ plain: true }) : permission;
  if (!data) return null;

  return {
    id: data.id,
    user_id: data.userId,
    family_id: data.familyId,
    permission: data.permission,
    created_at: data.createdAt,
    updated_at: data.updatedAt
  };
};
