export const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  
  // If it's already a full URL (like from Cloudinary), return it as is
  if (imagePath.startsWith('http')) return imagePath;
  
  // Otherwise, prepend the backend base URL
  const baseUrl = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace('/api', '') 
    : 'http://localhost:5000';
    
  return `${baseUrl}${imagePath}`;
};