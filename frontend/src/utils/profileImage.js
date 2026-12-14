export const MAX_PROFILE_IMAGE_BYTES = 1_048_576;

export const readProfileImage = (file) =>
  new Promise((resolve, reject) => {
    const supportedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!supportedTypes.includes(file.type)) {
      reject(new Error("Choose a JPEG, PNG, or WebP image."));
      return;
    }
    if (file.size > MAX_PROFILE_IMAGE_BYTES) {
      reject(new Error("Profile images must be 1 MiB or smaller."));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Unable to read the selected image."));
        return;
      }
      resolve(reader.result);
    };
    reader.onerror = () => reject(new Error("Unable to read the selected image."));
    reader.readAsDataURL(file);
  });
