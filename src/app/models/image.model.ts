export interface GeneralPictureModel {
    id?: number;
    idOrganization?: number;
    idGallery?: number;
    idResource?: number;
    y_position: 'center' | 'top' | 'bottom';
    x_position: 'center' | 'left' | 'right';
    zoom: number;
    src_path?: string;
    temp_src?: any;
  }
  