import { ConflictException } from '@nestjs/common';

export const isValidAllowedTypes = (req, file, callback) => {
  // Define the allowed file types
  const allowedTypes = [
    'application/pdf',
    'image/png',
    'image/jpg',
    'image/jpeg',
    // 'image/gif',
    // 'application/msword',
    // 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    // 'application/vnd.ms-excel',
    // 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    // 'application/vnd.ms-powerpoint',
    // 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    // 'text/plain',
    // 'text/csv',
    'application/xml',
    'application/json',
    // 'application/zip',
    // 'application/x-rar-compressed',
    // 'application/x-7z-compressed',
    // 'application/x-tar',
    // 'application/gzip',
    // 'application/x-bzip2',
    // 'audio/mpeg',
    // 'audio/wav',
    // 'audio/ogg',
    'video/mp4',
    'video/quicktime',
    'video/x-msvideo',
    'video/x-ms-wmv',
    'video/x-flv',
    'video/mpeg',
    'video/webm',
    // 'image/webp',
    // 'image/svg+xml',
    // 'text/html',
    // 'text/css',
    // 'application/javascript',
    // 'application/x-httpd-php',
  ];

  // Check if the file type is allowed
  if (allowedTypes.includes(file.mimetype)) {
    // Accept the file
    callback(null, true);
  } else {
    // Reject the file
    callback(new ConflictException('Invalid file type'), false);
  }
};
