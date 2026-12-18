// server/src/utils/seedAdmin.js
import prisma from '../config/db.js';

async function syncSingleAdmin() {
  try {
    await prisma.nguoiDung.deleteMany({ where: { email: 'admin@cvify.vn' } });
    await prisma.nguoiDung.updateMany({
      where: { email: { not: 'huynhquochieu127@gmail.com' }, vai_tro: 'admin' },
      data: { vai_tro: 'nguoi_dung' },
    });
    await prisma.nguoiDung.updateMany({
      where: { email: 'huynhquochieu127@gmail.com' },
      data: { vai_tro: 'admin' },
    });

    const admins = await prisma.nguoiDung.findMany({
      where: { vai_tro: 'admin' },
      select: { id: true, email: true, ho_ten: true, vai_tro: true },
    });
    console.log('✅ Danh sách Admin hiện tại (duy nhất 1 tài khoản):', admins);
  } catch (err) {
    console.error('❌ Lỗi cập nhật Admin:', err);
  } finally {
    await prisma.$disconnect();
  }
}

syncSingleAdmin();
