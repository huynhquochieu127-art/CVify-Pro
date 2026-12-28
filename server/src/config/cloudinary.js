// server/src/config/cloudinary.js
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

const hasConfig = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (hasConfig) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export function isCloudinaryConfigured() {
  return hasConfig;
}

/**
 * Tải trực tiếp Buffer ảnh lên Cloudinary qua upload_stream.
 * Trả về secure_url (https://res.cloudinary.com/...).
 */
export function uploadBufferToCloudinary(buffer, folder = 'cvify/mau-cv', options = {}) {
  return new Promise((resolve, reject) => {
    if (!hasConfig) {
      return reject(new Error('Chưa cấu hình CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET.'));
    }
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        ...options,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

export default cloudinary;
