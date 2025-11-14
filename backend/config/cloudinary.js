const cloudinary = require('cloudinary').v2;

function configureCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, CLOUDINARY_URL } = process.env;
  if (CLOUDINARY_URL) {
    cloudinary.config({ url: CLOUDINARY_URL });
  } else if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET) {
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
    });
  } else {
    console.warn('Cloudinary not fully configured. Set CLOUDINARY_URL or CLOUDINARY_CLOUD_NAME/KEY/SECRET in env.');
  }
  return cloudinary;
}

module.exports = { configureCloudinary };