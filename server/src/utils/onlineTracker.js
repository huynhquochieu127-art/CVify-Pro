// server/src/utils/onlineTracker.js
// Theo dõi trạng thái hoạt động (Online / Offline) thời gian thực trên RAM server
// Hoạt động tức thì 100% không phụ thuộc vào việc đã chạy lại prisma generate hay chưa

const ONLINE_TIMEOUT_MS = 2 * 60 * 1000; // 2 phút
const onlineMap = new Map(); // Map<number, number> (userId -> timestampMs)

export const danhDauDangHoatDong = (userId) => {
  const id = Number(userId);
  if (!id || Number.isNaN(id)) return;
  onlineMap.set(id, Date.now());
};

export const xoaTrangThaiHoatDong = (userId) => {
  const id = Number(userId);
  if (!id || Number.isNaN(id)) return;
  onlineMap.delete(id);
};

export const kiemTraDangHoatDong = (userId) => {
  const id = Number(userId);
  const last = onlineMap.get(id);
  if (!last) return false;
  if (Date.now() - last > ONLINE_TIMEOUT_MS) {
    onlineMap.delete(id);
    return false;
  }
  return true;
};

export const layThoiGianHoatDongCuoi = (userId) => {
  const last = onlineMap.get(Number(userId));
  return last ? new Date(last).toISOString() : null;
};

export const demSoNguoiDangOnline = () => {
  const now = Date.now();
  let count = 0;
  for (const [id, ts] of onlineMap.entries()) {
    if (now - ts <= ONLINE_TIMEOUT_MS) {
      count++;
    } else {
      onlineMap.delete(id);
    }
  }
  return count;
};
