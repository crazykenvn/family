// Dev seed script for frontend development (admin units + demo user/family/members).
(async () => {
  const { default: sequelize } = await import('../backend/config/db.js');
  const { initModels, AdminUnit, AdminUnitMerge, User, Family, Member } = await import('../backend/models/index.js');
  const { ensureFamilyHasCase } = await import('../backend/services/familyCaseService.js');
  const { createRequire } = await import('module');
  const require = createRequire(new URL('../backend/package.json', import.meta.url));
  const bcrypt = require('bcryptjs');

  initModels();

  const ensureAdminUnit = async (payload) => {
    if (!payload.code) return AdminUnit.create(payload);
    const existing = await AdminUnit.findOne({ where: { code: payload.code } });
    if (existing) return existing;
    return AdminUnit.create(payload);
  };

  try {
    await sequelize.authenticate();
    console.log('Connected to database');

    // Admin units (sample)
    const provinceOld = await ensureAdminUnit({
      code: 'P-OLD-01',
      name: 'Tinh Cu A',
      type: 'province',
      status: 'inactive',
      validFrom: '1990-01-01',
      validTo: '2023-12-31'
    });

    const provinceNew = await ensureAdminUnit({
      code: 'P-NEW-01',
      name: 'Tinh Moi A',
      type: 'province',
      status: 'active',
      validFrom: '2024-01-01'
    });

    await ensureAdminUnit({
      code: 'PG-01',
      name: 'Cum Tinh A',
      type: 'province_group',
      status: 'active',
      validFrom: '2024-01-01'
    });

    const communeOld = await ensureAdminUnit({
      code: 'C-OLD-01',
      name: 'Xa Cu A',
      type: 'commune',
      parentId: provinceOld.id,
      status: 'inactive',
      validFrom: '1990-01-01',
      validTo: '2023-12-31'
    });

    const communeNew = await ensureAdminUnit({
      code: 'C-NEW-01',
      name: 'Xa Moi A',
      type: 'commune',
      parentId: provinceNew.id,
      status: 'active',
      validFrom: '2024-01-01'
    });

    await ensureAdminUnit({
      code: 'CG-01',
      name: 'Cum Xa A',
      type: 'commune_group',
      parentId: provinceNew.id,
      status: 'active',
      validFrom: '2024-01-01'
    });

    const mergeProvince = await AdminUnitMerge.findOne({
      where: { fromUnitId: provinceOld.id, toUnitId: provinceNew.id }
    });
    if (!mergeProvince) {
      await AdminUnitMerge.create({
        fromUnitId: provinceOld.id,
        toUnitId: provinceNew.id,
        relationType: 'merged_into',
        effectiveDate: '2024-01-01'
      });
    }

    const mergeCommune = await AdminUnitMerge.findOne({
      where: { fromUnitId: communeOld.id, toUnitId: communeNew.id }
    });
    if (!mergeCommune) {
      await AdminUnitMerge.create({
        fromUnitId: communeOld.id,
        toUnitId: communeNew.id,
        relationType: 'merged_into',
        effectiveDate: '2024-01-01'
      });
    }

    // Demo user
    const demoEmail = 'demo@family.local';
    let demoUser = await User.findOne({ where: { email: demoEmail } });
    if (!demoUser) {
      const passwordHash = await bcrypt.hash('demo123', 10);
      demoUser = await User.create({
        username: 'demo',
        email: demoEmail,
        password: passwordHash,
        fullName: 'Demo User'
      });
    }

    // Demo family
    let demoFamily = await Family.findOne({ where: { userId: demoUser.id, familyName: 'Demo Family' } });
    if (!demoFamily) {
      demoFamily = await Family.create({
        userId: demoUser.id,
        familyName: 'Demo Family',
        address: 'Ap Mau 1',
        provinceId: provinceNew.id,
        communeId: communeNew.id,
        legacyProvinceId: provinceOld.id,
        legacyCommuneId: communeOld.id,
        isPublic: true
      });
      await ensureFamilyHasCase(demoFamily.id);
    }

    const membersCount = await Member.count({ where: { familyId: demoFamily.id } });
    if (membersCount === 0) {
      const father = await Member.create({
        familyId: demoFamily.id,
        fullName: 'Ong A',
        gender: 'male',
        relationship: 'parent',
        orderOfBirth: 1
      });
      await Member.create({
        familyId: demoFamily.id,
        fullName: 'Ba B',
        gender: 'female',
        relationship: 'spouse',
        orderOfBirth: 2
      });
      await Member.create({
        familyId: demoFamily.id,
        fullName: 'Con C',
        gender: 'male',
        relationship: 'child',
        parentId: father.id,
        orderOfBirth: 3
      });
    }

    console.log('Seed completed');
    console.log('Demo user: demo@family.local / demo123');
  } catch (err) {
    console.error('Seed failed', err);
  } finally {
    await sequelize.close();
  }
})();
