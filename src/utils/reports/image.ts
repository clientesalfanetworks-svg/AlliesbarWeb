import api from '@/services/config/apiConfig';

export async function getImageAsBase64(src: string): Promise<string | null> {
  try {
    if (!src) return null;

    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');

          const maxSize = 100;
          let { width, height } = img as any;

          if (width > height) {
            if (width > maxSize) {
              height = (height * maxSize) / width;
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = (width * maxSize) / height;
              height = maxSize;
            }
          }

          canvas.width = width;
          canvas.height = height;

          // white background for transparency
          if (ctx) {
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);
          }

          const dataURL = canvas.toDataURL('image/jpeg', 0.8);
          resolve(dataURL);
        } catch (error) {
          console.error('Error in canvas conversion:', error);
          resolve(null);
        }
      };

      img.onerror = (error) => {
        console.error('Error loading image:', error);
        resolve(null);
      };

      if (src.startsWith('http://') || src.startsWith('https://')) {
        img.src = src;
      } else if (src.startsWith('/')) {
        const apiBase = (api && (api.defaults?.baseURL || (api as any).baseURL)) || window.location.origin;
        const normalizedBase = apiBase.replace(/\/$/, '');
        img.src = `${normalizedBase}${src}`;
      } else {
        img.src = src;
      }
    });
  } catch (error) {
    console.error('Error converting image to base64:', error);
    return null;
  }
}

export async function svgDataUrlToPng(svgSrc: string, size = 80): Promise<string | null> {
  try {
    if (!svgSrc) return null;

    let src = svgSrc.trim();
    if (src.startsWith('<')) {
      src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(src)}`;
    } else if (!src.startsWith('data:') && !/^https?:\/\//.test(src) && !src.startsWith('/')) {
      src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(src)}`;
    }

    return await new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          let { width, height } = img as any;
          if (!width || !height) {
            width = size;
            height = size;
          }
          const maxSize = size;
          if (width > height) {
            if (width > maxSize) {
              height = (height * maxSize) / width;
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = (width * maxSize) / height;
              height = maxSize;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(width));
          canvas.height = Math.max(1, Math.round(height));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(null);
            return;
          }

          ctx.fillStyle = 'white';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          const pngDataUrl = canvas.toDataURL('image/png');
          resolve(pngDataUrl);
        } catch (err) {
          console.error('svgDataUrlToPng conversion error:', err);
          resolve(null);
        }
      };

      img.onerror = (err) => {
        console.warn('svgDataUrlToPng image load error:', err);
        resolve(null);
      };

      img.src = src;
    });
  } catch (error) {
    console.error('svgDataUrlToPng unexpected error:', error);
    return null;
  }
}
