import FormData from 'form-data';

export const parseFilesToFormData = (files: Array<Express.Multer.File>) => {
  const formData = new FormData();

  files.forEach((file, index) => {
    formData.append(`file${index}`, file.buffer, {
      filename: file.originalname,
      contentType: file.mimetype,
    });
  });

  return formData;
};
