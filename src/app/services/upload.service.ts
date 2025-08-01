import { Injectable } from '@angular/core';
import { UtilityService } from './utility.service';
import { environment } from 'src/environments/environment.prod';
import { IonProgressBar } from '@ionic/angular';
import { EventFile } from '../models/event.model';

export interface ImageData {
  idOrganization: number;
  topic: string;
  path: string;
  created_by: number;
  total_size: number;
}

@Injectable({
  providedIn: 'root'
})
export class UploadService {


  constructor(
    private utility_service: UtilityService
  ) { }

  // // public uploadWithProgress(file: File, randomName = false, callback: any, path?: string) {
  // //   const formData = new FormData()

  // //   // Set random name if required
  // //   let filename: string = file.name
  // //   if (randomName) {
  // //     let ext: string = filename.split('.').pop()
  // //     filename = `${this.random.makeId()}.${ext}`
  // //   }
  // //   if (!this.currentUser) {
  // //     this.currentUser = this.userService.getCurrentUser();
  // //   }
  // //   let route = this.currentUser.topic;

  // //   if (path) {
  // //     route = `${route}/${path}`;
  // //   }

  // //   formData.append('topic', route)
  // //   formData.append('idOrganization', this.currentUser.idIglesia)
  // //   formData.append('created_by', this.currentUser.idUsuario)
  // //   formData.append('v2', 'true'); // Not ready yet. DO NOT ACTIVATE
  // //   formData.append('image', file, filename)

  // //   return new Promise((resolve, reject) => {
  // //     // Upload photo
  // //     const xhr = new XMLHttpRequest();
  // //     xhr.responseType = 'json';
  // //     xhr.upload.addEventListener('progress', callback);
  // //     const link = `${environment.apiUrl}/upload_file_v2`;
  // //     xhr.addEventListener('load', event => resolve(event), false);
  // //     xhr.open('post', link);
  // //     xhr.timeout = 45000;
  // //     xhr.send(formData);
  // //   });
  // // }
  public upload(idOrganization: number, topic: string, file: File, callback: any, path?: string) {
    const formData = new FormData()

    // Set random name if required
    let filename: string = file.name
    // if (!this.currentUser) {
    //   this.currentUser = this.userService.getCurrentUser();
    // }
    let route = topic;

    if (path) {
      route = `${route}/${path}`;
    }
    console.log(route);


    formData.append('topic', route)
    formData.append('idOrganization', idOrganization.toString())
    formData.append('created_by', '78')
    formData.append('v2', 'true'); // Not ready yet. DO NOT ACTIVATE
    formData.append('image', file, filename)

    return new Promise<any>((resolve, reject) => {
      // Upload photo
      const xhr = new XMLHttpRequest();
      xhr.responseType = 'json';
      xhr.upload.addEventListener('progress', callback);
      const link = `${environment.api_url}/upload_file_v2`;
      xhr.addEventListener('load', event => {
        console.log(event);
        resolve(event)
      }, false);
      xhr.open('post', link);
      xhr.timeout = 45000;
      xhr.send(formData);
    });
  }

  async upload__with_progress_old(
    files: File[], idOrganization: number,
    topic: string,
    progress_bar: IonProgressBar,
    equal_percent = 1,
    track_info?: any) {
    let total_size = 0;
    let uploaded_size = progress_bar.value;
    for (let i = 0; i < files.length; i++) {
      total_size += files[i].size;
    }
    console.log(total_size);

    for (let i = 0; i < files.length; i++) {
      const formData = new FormData()
      const file = files[i];
      const percent_size = file.size / total_size;


      console.log(file);
      console.log(percent_size);

      // Set random name if required
      let filename: string = file.name
      // if (!this.currentUser) {
      //   this.currentUser = this.userService.getCurrentUser();
      // }
      let route = topic;

      // if (path) {
      //   route = `${route}/${path}`;
      // }
      console.log(route);


      formData.append('topic', route)
      formData.append('idOrganization', idOrganization.toString())
      formData.append('created_by', '78')
      formData.append('v2', 'true'); // Not ready yet. DO NOT ACTIVATE
      formData.append('image', file, filename)
      const promise = await new Promise<any>((resolve, reject) => {
        // Upload photo
        const xhr = new XMLHttpRequest();
        xhr.responseType = 'json';
        xhr.upload.addEventListener('progress', (event) => {
          // equal_percent = 100%
          const advance_percent = event.loaded / file.size; // Lo que avanzó
          const percent = equal_percent * advance_percent * percent_size;  //
          console.log(advance_percent);
          console.log(equal_percent);
          console.log(percent);

          console.log(uploaded_size + percent);
          // // console.log(event);
          // // console.log(percent / 100 * equal_percent);
          let increment = uploaded_size + percent;
          if (increment > (uploaded_size + equal_percent)) {
            increment = uploaded_size + equal_percent;
          }
          progress_bar.value = increment;


          if (track_info) {
            track_info.message = `Uploading file...`;
            if (files.length > 1) {
              track_info.message += ` (${i + 1}/${files.length})`;
            }
            track_info.progress = progress_bar.value;
          }
        });
        const link = `${environment.api_url}/upload_file_v2`;
        xhr.addEventListener('load', event => {
          console.log(event);
          uploaded_size += percent_size * equal_percent;
          console.log(uploaded_size);
          resolve(event)
        }, false);
        xhr.open('post', link);
        xhr.timeout = 45000;
        xhr.send(formData);
      });
      console.log(uploaded_size);


    }

  }


  async upload_with_progress(
    elements_array: EventFile[],
    image_data: ImageData,
    equal_percent: number = 1,
    track_info: { message: string; progress: number; wait_time: number; }
  ) {
    // let total_size = 0;
    let prev_progress = track_info.progress;
    for (let i = 0; i < elements_array.length; i++) {
      const formData = new FormData()
      const file = elements_array[i].file;
      const percent_size = file.size / image_data.total_size;
      let filename: string = file.name
      let route = image_data.topic;

      if (image_data.path) {
        route = `${route}/${image_data.path}`;
      }

      formData.append('topic', route)
      formData.append('idOrganization', image_data.idOrganization.toString())
      formData.append('created_by', image_data.created_by.toString())
      formData.append('v2', 'true'); // Not ready yet. DO NOT ACTIVATE
      formData.append('image', file, filename)
      const promise = await new Promise<any>((resolve, reject) => {
        // Upload photo
        const xhr = new XMLHttpRequest();
        xhr.responseType = 'json';
        xhr.upload.addEventListener('progress', (event) => {
          const advance_percent = event.loaded / file.size; // Lo que avanzó
          const percent = equal_percent * advance_percent * percent_size;  //
          let increment = prev_progress + percent;
          if (increment > (prev_progress + equal_percent)) {
            increment = prev_progress + equal_percent;
          }
          track_info.progress = increment;

          if (track_info) {
            track_info.message = `Uploading file...`;
            if (elements_array.length > 1) {
              track_info.message += ` (${i + 1}/${elements_array.length})`;
            }
          }
        });
        const link = `${environment.api_url}/upload_file_v2`;
        xhr.addEventListener('load', (event: ProgressEvent) => {
          prev_progress += percent_size * equal_percent;
          const target = event.target as XMLHttpRequest;
          elements_array[i].idResource = target.response.file_info.id;
          resolve(event)
        }, false);
        xhr.open('post', link);
        xhr.timeout = 45000;
        xhr.send(formData);
      });
    }

  }
}
