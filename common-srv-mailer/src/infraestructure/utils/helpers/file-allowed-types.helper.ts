import { ConflictException } from '@nestjs/common';

export const isValidAllowedTypes = (req, file, callback) => {
  // Define the allowed file types
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ];

  // Check if the file type is allowed
  if (allowedTypes.includes(file.mimetype)) {
    // Accept the file
    callback(null, true);
  } else {
    // Reject the file
    callback(
      new ConflictException(`${file.mimetype} is invalid file type`),
      false,
    );
  }
};
