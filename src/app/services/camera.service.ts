import { Injectable } from '@angular/core';
import { Camera, CameraResultType, Photo } from '@capacitor/camera';
import { UtilityService } from './utility.service';

export const MIME_TYPES = {
  'text/plain': 'txt',
  'text/html': 'html',
  'text/css': 'css',
  'text/javascript': 'js',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/bmp': 'bmp',
  'image/svg+xml': 'svg',
  'image/webp': 'webp',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
  'audio/ogg': 'ogg',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/ogg': 'ogg',
  'application/json': 'json',
  'application/pdf': 'pdf',
  'application/xml': 'xml',
  'application/zip': 'zip',
  'application/javascript': 'js',
  'application/octet-stream': '', // File extension may vary
  'font/ttf': 'ttf',
  'font/otf': 'otf',
  'font/woff': 'woff',
  'font/woff2': 'woff2'
};
export interface CameraCapture {
  image: Photo;
  blob: Blob;
  file: File
}
@Injectable({
  providedIn: 'root'
})
export class CameraService {

  constructor(
    private utility_service: UtilityService
  ) { }

  async takePicture() {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.Uri
    });

    const blob = await this.convertImageToBlob(image);

    const file = await this.convertBlobToFile(blob)
    const response = {
      image,
      blob,
      file
    }
    return response;
  }

  async convertImageToBlob(image: Photo): Promise<Blob> {
    const response = await fetch(image.webPath!);
    const blob = await response.blob();
    return blob;
  }

  async convertBlobToFile(blob: Blob): Promise<File> {
    const extention = this.utility_service.getFileExtensionFromMimeType(blob.type);
    const random_name = `${this.utility_service.getRandomName(12)}.${extention}`;
    const file = new File([blob], random_name, { type: blob.type });
    return file;
  }

}
