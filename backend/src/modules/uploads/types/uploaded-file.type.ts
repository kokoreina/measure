export type UploadedCsvFile = {
  originalname: string;
  mimetype?: string;
  size: number;
  buffer: Buffer;
};
